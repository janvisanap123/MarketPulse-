const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const makeId = () => new mongoose.Types.ObjectId();

const clone = (val) => {
  if (val instanceof mongoose.Types.ObjectId) return new mongoose.Types.ObjectId(String(val));
  if (val instanceof Date) return new Date(val.getTime());
  if (Array.isArray(val)) return val.map(clone);
  if (val && typeof val === 'object') {
    const out = {};
    Object.keys(val).forEach((k) => {
      out[k] = clone(val[k]);
    });
    return out;
  }
  return val;
};

const getByPath = (obj, path) =>
  path.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), obj);

const setByPath = (obj, path, val) => {
  const parts = path.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i += 1) {
    if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = val;
};

const matchValue = (docVal, cond) => {
  if (cond instanceof RegExp) {
    return cond.test(String(docVal ?? ''));
  }
  if (cond && typeof cond === 'object' && !(cond instanceof mongoose.Types.ObjectId) && !(cond instanceof Date)) {
    if (cond.$in) return cond.$in.some((item) => String(item) === String(docVal));
    if (cond.$ne !== undefined) return String(docVal) !== String(cond.$ne);
    if (cond.$gte !== undefined && !(Number(docVal) >= Number(cond.$gte))) return false;
    if (cond.$lt !== undefined && !(new Date(docVal).getTime() < new Date(cond.$lt).getTime())) return false;
    return true;
  }
  if (docVal instanceof mongoose.Types.ObjectId || cond instanceof mongoose.Types.ObjectId) {
    return String(docVal) === String(cond);
  }
  return docVal === cond;
};

const matchesFilter = (doc, filter = {}) => {
  for (const [key, val] of Object.entries(filter)) {
    if (key === '$or') {
      if (!val.some((branch) => matchesFilter(doc, branch))) return false;
      continue;
    }
    const docVal = getByPath(doc, key);
    if (!matchValue(docVal, val)) return false;
  }
  return true;
};

const attachModelStub = (Model, store, allStores, opts = {}) => {
  const wrapDoc = (raw) => {
    const doc = clone(raw);
    const hidden = new Set(opts.hiddenFields || []);

    const wrapInstance = (target) => {
      target.toJSON = () => {
        const plain = clone(target);
        hidden.forEach((f) => delete plain[f]);
        delete plain.toJSON;
        delete plain.save;
        delete plain.deleteOne;
        delete plain.comparePassword;
        delete plain.__isNew;
        return plain;
      };

      target.save = async () => {
        target.updatedAt = new Date();
        if (opts.onBeforeSave) {
          await opts.onBeforeSave(target);
        }
        const idx = store.findIndex((item) => String(item._id) === String(target._id));
        const clean = target.toJSON();
        hidden.forEach((f) => {
          if (target[f] !== undefined) clean[f] = target[f];
        });
        if (idx >= 0) store[idx] = clean;
        else store.push(clean);
        return wrapInstance(clean);
      };

      target.deleteOne = async () => {
        const idx = store.findIndex((item) => String(item._id) === String(target._id));
        if (idx >= 0) store.splice(idx, 1);
      };

      if (opts.methods) {
        Object.entries(opts.methods).forEach(([mName, fn]) => {
          target[mName] = (...args) => fn(target, ...args);
        });
      }

      return target;
    };

    return wrapInstance(doc);
  };

  const applyPopulate = (docs, populates) => {
    if (!populates.length) return docs;
    return docs.map((doc) => {
      const next = wrapDoc(doc);
      populates.forEach(({ path, select }) => {
        const refModelName = opts.refs?.[path];
        if (!refModelName || !allStores[refModelName]) return;
        const val = getByPath(next, path);
        if (!val) return;
        const refDoc = allStores[refModelName].find((r) => String(r._id) === String(val));
        if (!refDoc) return;
        const clonedRef = clone(refDoc);
        if (select) {
          const fields = select.split(' ').filter(Boolean);
          const picked = { _id: clonedRef._id };
          fields.forEach((f) => {
            if (clonedRef[f] !== undefined) picked[f] = clonedRef[f];
          });
          setByPath(next, path, picked);
        } else {
          setByPath(next, path, clonedRef);
        }
      });
      return next;
    });
  };

  const buildQuery = (initialDocs, single = false) => {
    const state = {
      populates: [],
      sortSpec: null,
      skipCount: 0,
      limitCount: null,
      selectSpec: '',
    };

    const execute = async () => {
      let rows = initialDocs().map(wrapDoc);
      if (state.sortSpec) {
        const [[field, dir]] = Object.entries(state.sortSpec);
        rows.sort((a, b) => {
          const va = a[field] ?? 0;
          const vb = b[field] ?? 0;
          if (va < vb) return dir === 1 ? -1 : 1;
          if (va > vb) return dir === 1 ? 1 : -1;
          return 0;
        });
      }
      if (state.skipCount) rows = rows.slice(state.skipCount);
      if (state.limitCount !== null) rows = rows.slice(0, state.limitCount);
      rows = applyPopulate(rows, state.populates);

      if (state.selectSpec.includes('+password')) {
        rows.forEach((r) => {
          const orig = store.find((s) => String(s._id) === String(r._id));
          if (orig?.password) r.password = orig.password;
        });
      } else if (state.selectSpec) {
        const parts = state.selectSpec.split(/\s+/).filter(Boolean);
        const includeFields = parts.filter((f) => !f.startsWith('-'));
        if (includeFields.length > 0) {
          rows = rows.map((r) => {
            const projected = { _id: r._id };
            includeFields.forEach((f) => {
              if (r[f] !== undefined) projected[f] = r[f];
            });
            return projected;
          });
        }
      }

      if (single) return rows[0] || null;
      return rows;
    };

    const query = {
      populate(path, select = '') {
        state.populates.push({ path, select });
        return query;
      },
      sort(spec) {
        state.sortSpec = spec;
        return query;
      },
      skip(n) {
        state.skipCount = n;
        return query;
      },
      limit(n) {
        state.limitCount = n;
        return query;
      },
      select(spec) {
        state.selectSpec = String(spec || '');
        return query;
      },
      then(resolve, reject) {
        return execute().then(resolve, reject);
      },
    };
    return query;
  };

  Model.find = (filter = {}) => buildQuery(() => store.filter((d) => matchesFilter(d, filter)), false);
  Model.findOne = (filter = {}) =>
    buildQuery(() => {
      const hit = store.find((d) => matchesFilter(d, filter));
      return hit ? [hit] : [];
    }, true);
  Model.findById = (id) =>
    buildQuery(() => {
      const hit = store.find((d) => String(d._id) === String(id));
      return hit ? [hit] : [];
    }, true);
  Model.countDocuments = async (filter = {}) => store.filter((d) => matchesFilter(d, filter)).length;
  Model.exists = async (filter = {}) => {
    const hit = store.find((d) => matchesFilter(d, filter));
    return hit ? { _id: hit._id } : null;
  };

  Model.create = async (payload) => {
    const doc = {
      _id: makeId(),
      createdAt: new Date(),
      updatedAt: new Date(),
      ...(opts.defaults ? opts.defaults() : {}),
      ...clone(payload),
    };
    if (opts.onBeforeCreate) {
      await opts.onBeforeCreate(doc, store);
    }
    store.push(doc);
    return wrapDoc(doc);
  };

  Model.insertMany = async (items) => {
    const inserted = [];
    for (const item of items) {
      inserted.push(await Model.create(item));
    }
    return inserted;
  };

  Model.findByIdAndUpdate = async (id, update = {}, options = {}) => {
    const idx = store.findIndex((d) => String(d._id) === String(id));
    if (idx < 0) return null;
    const current = clone(store[idx]);
    if (update.$inc) {
      Object.entries(update.$inc).forEach(([k, v]) => {
        current[k] = (Number(current[k]) || 0) + v;
      });
    }
    Object.entries(update).forEach(([k, v]) => {
      if (!k.startsWith('$')) current[k] = v;
    });
    current.updatedAt = new Date();
    store[idx] = current;
    return options.new === false ? wrapDoc(store[idx]) : wrapDoc(current);
  };

  Model.updateMany = async (filter = {}, update = {}) => {
    let count = 0;
    const setter = update.$set || update;
    store.forEach((doc, idx) => {
      if (matchesFilter(doc, filter)) {
        store[idx] = { ...doc, ...clone(setter), updatedAt: new Date() };
        count += 1;
      }
    });
    return { modifiedCount: count };
  };

  Model.updateOne = async (filter = {}, update = {}, options = {}) => {
    const hit = store.find((d) => matchesFilter(d, filter));
    if (hit) {
      if (update.$set) Object.assign(hit, clone(update.$set));
      return { modifiedCount: 1 };
    }
    if (options.upsert && update.$setOnInsert) {
      await Model.create(update.$setOnInsert);
      return { upsertedCount: 1 };
    }
    return { modifiedCount: 0 };
  };

  Model.deleteMany = async (filter = {}) => {
    for (let i = store.length - 1; i >= 0; i -= 1) {
      if (matchesFilter(store[i], filter)) store.splice(i, 1);
    }
    return { deletedCount: 1 };
  };

  Model.aggregate = async (pipeline = []) => {
    if (opts.customAggregate) {
      return opts.customAggregate(store, allStores, pipeline);
    }
    return [];
  };
};

const setupInMemoryModels = () => {
  const User = require('../../models/User');
  const Company = require('../../models/Company');
  const Contact = require('../../models/Contact');
  const Lead = require('../../models/Lead');
  const Activity = require('../../models/Activity');
  const Campaign = require('../../models/Campaign');
  const CampaignAccount = require('../../models/CampaignAccount');
  const Task = require('../../models/Task');
  const Notification = require('../../models/Notification');

  const stores = {
    User: [],
    Company: [],
    Contact: [],
    Lead: [],
    Activity: [],
    Campaign: [],
    CampaignAccount: [],
    Task: [],
    Notification: [],
  };

  attachModelStub(User, stores.User, stores, {
    hiddenFields: ['password'],
    defaults: () => ({ role: 'sales_representative', isActive: true, tokenVersion: 0, phone: '' }),
    onBeforeCreate: async (doc, store) => {
      doc.email = String(doc.email).trim().toLowerCase();
      if (store.some((u) => u.email === doc.email)) {
        const err = new Error('Duplicate email');
        err.code = 11000;
        err.keyValue = { email: doc.email };
        throw err;
      }
      doc.password = await bcrypt.hash(String(doc.password), 6);
    },
    onBeforeSave: async (doc) => {
      if (doc.password && !String(doc.password).startsWith('$2')) {
        doc.password = await bcrypt.hash(String(doc.password), 6);
      }
    },
    methods: {
      comparePassword: async (doc, candidate) => bcrypt.compare(String(candidate), doc.password),
    },
  });

  attachModelStub(Company, stores.Company, stores, {
    defaults: () => ({
      size: '11-50',
      annualRevenue: 0,
      status: 'active',
      intentScore: 0,
      intentLevel: 'Low',
      lastActivityAt: null,
      assignedTo: null,
      notes: '',
    }),
    refs: { assignedTo: 'User', createdBy: 'User' },
    customAggregate: (store, _all, pipeline) => {
      const matchStage = pipeline.find((s) => s.$match)?.$match || {};
      const rows = store.filter((d) => matchesFilter(d, matchStage));
      const groupField = pipeline.find((s) => s.$group)?.$group?._id;
      if (groupField === '$intentLevel') {
        const grouped = new Map();
        rows.forEach((r) => {
          const cur = grouped.get(r.intentLevel) || { _id: r.intentLevel, count: 0, sum: 0 };
          cur.count += 1;
          cur.sum += r.intentScore || 0;
          grouped.set(r.intentLevel, cur);
        });
        return [...grouped.values()].map((g) => ({
          _id: g._id,
          count: g.count,
          averageScore: g.sum / g.count,
        }));
      }
      if (groupField === '$industry') {
        const grouped = new Map();
        rows.forEach((r) => {
          const cur = grouped.get(r.industry) || { _id: r.industry, companies: 0, scoreSum: 0, totalRevenue: 0 };
          cur.companies += 1;
          cur.scoreSum += r.intentScore || 0;
          cur.totalRevenue += r.annualRevenue || 0;
          grouped.set(r.industry, cur);
        });
        return [...grouped.values()].map((g) => ({
          _id: g._id,
          companies: g.companies,
          avgIntentScore: g.scoreSum / g.companies,
          totalRevenue: g.totalRevenue,
        }));
      }
      return [];
    },
  });

  attachModelStub(Contact, stores.Contact, stores, {
    defaults: () => ({ phone: '', designation: '', isPrimary: false }),
    refs: { company: 'Company', createdBy: 'User' },
    onBeforeCreate: async (doc, store) => {
      doc.email = String(doc.email).trim().toLowerCase();
      if (store.some((c) => String(c.company) === String(doc.company) && c.email === doc.email)) {
        const err = new Error('Duplicate contact email');
        err.code = 11000;
        err.keyValue = { company: doc.company, email: doc.email };
        throw err;
      }
    },
  });

  attachModelStub(Lead, stores.Lead, stores, {
    defaults: () => ({
      stage: 'New',
      estimatedValue: 0,
      source: 'Website Tracking',
      followUpDate: null,
      convertedAt: null,
      notes: [],
    }),
    refs: { company: 'Company', contact: 'Contact', assignedTo: 'User', createdBy: 'User' },
    customAggregate: (store, all, pipeline) => {
      const matchStage = pipeline.find((s) => s.$match)?.$match || {};
      const rows = store.filter((d) => matchesFilter(d, matchStage));
      const groupId = pipeline.find((s) => s.$group)?.$group?._id;
      if (groupId === null) {
        return [
          {
            _id: null,
            convertedCount: rows.filter((r) => r.stage === 'Converted').length,
            activePipelineValue: rows
              .filter((r) => r.stage !== 'Lost')
              .reduce((acc, r) => acc + (r.estimatedValue || 0), 0),
            convertedRevenue: rows
              .filter((r) => r.stage === 'Converted')
              .reduce((acc, r) => acc + (r.estimatedValue || 0), 0),
          },
        ];
      }
      if (groupId === '$stage') {
        const map = new Map();
        rows.forEach((r) => {
          const cur = map.get(r.stage) || { _id: r.stage, count: 0, value: 0 };
          cur.count += 1;
          cur.value += r.estimatedValue || 0;
          map.set(r.stage, cur);
        });
        return [...map.values()];
      }
      if (groupId === '$assignedTo') {
        const map = new Map();
        rows.forEach((r) => {
          if (!r.assignedTo) return;
          const k = String(r.assignedTo);
          const cur = map.get(k) || { _id: r.assignedTo, totalLeads: 0, convertedLeads: 0, pipelineValue: 0 };
          cur.totalLeads += 1;
          if (r.stage === 'Converted') cur.convertedLeads += 1;
          cur.pipelineValue += r.estimatedValue || 0;
          map.set(k, cur);
        });
        return [...map.values()].map((item) => {
          const u = all.User.find((usr) => String(usr._id) === String(item._id));
          return {
            repName: u?.name || 'Rep',
            totalLeads: item.totalLeads,
            convertedLeads: item.convertedLeads,
            pipelineValue: item.pipelineValue,
          };
        });
      }
      return [];
    },
  });

  attachModelStub(Activity, stores.Activity, stores, {
    defaults: () => ({ pageUrl: '/demo', scoreAwarded: 0, metadata: {} }),
    refs: { company: 'Company' },
    onBeforeCreate: async (doc, store) => {
      if (
        store.some(
          (a) =>
            String(a.company) === String(doc.company) &&
            a.sessionId === doc.sessionId &&
            a.eventType === doc.eventType
        )
      ) {
        const err = new Error('Duplicate activity event');
        err.code = 11000;
        err.keyValue = { company: doc.company, sessionId: doc.sessionId, eventType: doc.eventType };
        throw err;
      }
    },
    customAggregate: (store, _all, pipeline) => {
      const matchStage = pipeline.find((s) => s.$match)?.$match || {};
      const rows = store.filter((d) => matchesFilter(d, matchStage));
      const map = new Map();
      rows.forEach((r) => {
        const day = new Date(r.createdAt).toISOString().slice(0, 10);
        const cur = map.get(day) || { _id: day, events: 0, scorePoints: 0 };
        cur.events += 1;
        cur.scorePoints += r.scoreAwarded || 0;
        map.set(day, cur);
      });
      return [...map.values()];
    },
  });

  attachModelStub(Campaign, stores.Campaign, stores, {
    defaults: () => ({ status: 'Draft', budget: 0, targetAudience: {}, description: '' }),
    refs: { createdBy: 'User' },
    customAggregate: (store, all) =>
      store.map((camp) => {
        const accs = all.CampaignAccount.filter((a) => String(a.campaign) === String(camp._id));
        return {
          _id: camp._id,
          name: camp.name,
          status: camp.status,
          targeted: accs.filter((a) => a.engagementStatus === 'targeted').length,
          engaged: accs.filter((a) => a.engagementStatus === 'engaged').length,
          converted: accs.filter((a) => a.engagementStatus === 'converted').length,
        };
      }),
  });

  attachModelStub(CampaignAccount, stores.CampaignAccount, stores, {
    defaults: () => ({ engagementStatus: 'targeted', engagedAt: null }),
    refs: { campaign: 'Campaign', company: 'Company', addedBy: 'User' },
    customAggregate: (store) => {
      const map = new Map();
      store.forEach((acc) => {
        const k = String(acc.campaign);
        const cur = map.get(k) || {
          _id: acc.campaign,
          totalAccounts: 0,
          targetedCount: 0,
          engagedCount: 0,
          convertedCount: 0,
        };
        cur.totalAccounts += 1;
        if (acc.engagementStatus === 'targeted') cur.targetedCount += 1;
        if (acc.engagementStatus === 'engaged') cur.engagedCount += 1;
        if (acc.engagementStatus === 'converted') cur.convertedCount += 1;
        map.set(k, cur);
      });
      return [...map.values()];
    },
  });

  attachModelStub(Task, stores.Task, stores, {
    defaults: () => ({ priority: 'Medium', status: 'Pending', dueNotifiedAt: null, completedAt: null }),
    refs: { assignedTo: 'User', assignedBy: 'User', company: 'Company', lead: 'Lead' },
  });

  attachModelStub(Notification, stores.Notification, stores, {
    defaults: () => ({ isRead: false, readAt: null, relatedModel: null, relatedId: null }),
    refs: { user: 'User' },
  });

  return stores;
};

module.exports = { setupInMemoryModels };
