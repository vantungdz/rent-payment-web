module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[project]/src/lib/mongodb.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongodb$29$__ = __turbopack_context__.i("[externals]/mongodb [external] (mongodb, cjs, [project]/node_modules/mongodb)");
;
const uri = process.env.MONGODB_URI;
const options = {};
let client;
let clientPromise;
if (!global._mongoClientPromise) {
    client = new __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongodb$29$__["MongoClient"](uri, options);
    global._mongoClientPromise = client.connect();
}
clientPromise = global._mongoClientPromise;
const __TURBOPACK__default__export__ = clientPromise;
}),
"[project]/src/lib/db.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getDB",
    ()=>getDB
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/mongodb.ts [app-route] (ecmascript)");
;
async function getDB() {
    const client = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"];
    return client.db("rent-payment");
}
}),
"[project]/src/services/billService.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createBill",
    ()=>createBill,
    "getAllBillMembers",
    ()=>getAllBillMembers,
    "getBillById",
    ()=>getBillById,
    "getBills",
    ()=>getBills
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongodb$29$__ = __turbopack_context__.i("[externals]/mongodb [external] (mongodb, cjs, [project]/node_modules/mongodb)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/db.ts [app-route] (ecmascript)");
;
;
function mapDoc(doc, dateFields = []) {
    const { _id, ...rest } = doc;
    const mapped = {
        ...rest,
        id: _id != null ? String(_id) : undefined
    };
    for (const key of dateFields){
        if (mapped[key] instanceof Date) {
            mapped[key] = mapped[key].toISOString();
        }
    }
    return mapped;
}
async function ensureBillMembersIndex() {
    const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDB"])();
    await db.collection("bill_members").createIndex({
        billId: 1
    }).catch(()=>{});
}
async function createBill(title, totalAmount, userIds, createdByUserId) {
    const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDB"])();
    const validIds = userIds.filter((id)=>typeof id === "string" && /^[a-f\d]{24}$/i.test(id));
    if (validIds.length === 0) throw new Error("No valid user IDs");
    const users = await db.collection("users").find({
        _id: {
            $in: validIds.map((id)=>new __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongodb$29$__["ObjectId"](id))
        }
    }).toArray();
    if (users.length !== validIds.length) throw new Error("Some users not found");
    const memberCount = users.length;
    const amountPerUser = Math.floor(totalAmount / memberCount);
    const createdBy = new __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongodb$29$__["ObjectId"](createdByUserId);
    const billResult = await db.collection("bills").insertOne({
        title: title.trim(),
        totalAmount,
        memberCount,
        amountPerUser,
        status: "active",
        createdBy,
        createdAt: new Date()
    });
    const billId = billResult.insertedId;
    await ensureBillMembersIndex();
    await db.collection("bill_members").insertMany(users.map((user)=>({
            billId,
            userId: user._id,
            userName: user.name ?? "Unknown",
            amount: amountPerUser,
            status: "pending",
            paidAt: null
        })));
    return billId.toString();
}
async function getBills() {
    const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDB"])();
    const bills = await db.collection("bills").find().toArray();
    const result = await Promise.all(bills.map(async (bill)=>{
        const members = await db.collection("bill_members").find({
            billId: bill._id
        }).toArray();
        const paidCount = members.filter((m)=>m.status === "paid").length;
        const mapped = mapDoc(bill, [
            "createdAt"
        ]);
        if (mapped.memberCount == null) mapped.memberCount = members.length;
        return {
            ...mapped,
            paidCount
        };
    }));
    return result;
}
async function getBillById(billId) {
    const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDB"])();
    const id = __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongodb$29$__["ObjectId"].isValid(billId) ? new __TURBOPACK__imported__module__$5b$externals$5d2f$mongodb__$5b$external$5d$__$28$mongodb$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongodb$29$__["ObjectId"](billId) : null;
    if (!id) return null;
    const bill = await db.collection("bills").findOne({
        _id: id
    });
    if (!bill) return null;
    const members = await db.collection("bill_members").find({
        billId: id
    }).toArray();
    return {
        bill: mapDoc(bill, [
            "createdAt"
        ]),
        members: members.map((m)=>{
            const out = mapDoc(m, [
                "paidAt"
            ]);
            out.billId = billId;
            const uid = m.userId;
            out.userId = uid != null ? String(uid) : undefined;
            return out;
        })
    };
}
async function getAllBillMembers() {
    const db = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getDB"])();
    await ensureBillMembersIndex();
    const members = await db.collection("bill_members").find().toArray();
    return members.map((m)=>{
        const out = mapDoc(m, [
            "paidAt"
        ]);
        const bid = m.billId;
        const uid = m.userId;
        out.billId = bid != null ? String(bid) : undefined;
        out.userId = uid != null ? String(uid) : undefined;
        return out;
    });
}
}),
"[project]/src/app/api/bills/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "POST",
    ()=>POST,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$billService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/billService.ts [app-route] (ecmascript)");
;
const dynamic = "force-dynamic";
async function GET() {
    const bills = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$billService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getBills"])();
    return Response.json(bills);
}
async function POST(request) {
    let body;
    try {
        body = await request.json();
    } catch  {
        return Response.json({
            error: "Invalid JSON body"
        }, {
            status: 400
        });
    }
    const { title, totalAmount, userIds } = body;
    if (!title || typeof title !== "string" || title.trim() === "") {
        return Response.json({
            error: "title is required"
        }, {
            status: 400
        });
    }
    if (typeof totalAmount !== "number" || totalAmount <= 0 || !Number.isFinite(totalAmount)) {
        return Response.json({
            error: "totalAmount must be a positive number"
        }, {
            status: 400
        });
    }
    if (!Array.isArray(userIds) || userIds.length === 0) {
        return Response.json({
            error: "At least one user must be selected"
        }, {
            status: 400
        });
    }
    try {
        const createdBy = userIds[0];
        const billId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$billService$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["createBill"])(title, totalAmount, userIds, createdBy);
        return Response.json({
            success: true,
            billId
        });
    } catch (e) {
        const message = e instanceof Error ? e.message : "Failed to create bill";
        return Response.json({
            error: message
        }, {
            status: 400
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__95ebc04b._.js.map