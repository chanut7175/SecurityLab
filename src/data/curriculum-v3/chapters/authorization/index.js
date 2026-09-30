import { createPolicyConcept } from '../../policy-concept.js'

const contexts = ['Document API', 'Order Service', 'Support Console', 'Tenant Dashboard', 'Billing Export']
const preview = 'access-console'

export const ownershipConcept = createPolicyConcept({
  id: 'ownership', chapterId: 'authorization', title: 'Resource Ownership', functionBase: 'checkOwnership', previewFamily: preview,
  secureExpression: "input.trustedUserId === input.resourceOwnerId && input.resourceId === 'mock-record-201'",
  allowInput: { trustedUserId: 'mock-user-101', resourceOwnerId: 'mock-user-101', resourceId: 'mock-record-201' },
  denyInput: { trustedUserId: 'mock-user-999', resourceOwnerId: 'mock-user-101', resourceId: 'mock-record-201' },
  terms: ['Ownership Check', 'Deny by Default'], threat: 'Unauthorized resource access', protectedAsset: 'เอกสารจำลอง',
  decision: 'อนุญาตเมื่อ trusted identity เป็นเจ้าของ resource เท่านั้น', boundary: 'Backend authorization layer', contexts,
})

export const idorConcept = createPolicyConcept({
  id: 'idor-bola', chapterId: 'authorization', title: 'IDOR / BOLA', functionBase: 'preventIdor', previewFamily: preview,
  secureExpression: 'input.serverLookup === true && input.trustedUserId === input.resourceOwnerId',
  allowInput: { requestedId: 'mock-order-1', serverLookup: true, trustedUserId: 'mock-user-1', resourceOwnerId: 'mock-user-1' },
  denyInput: { requestedId: 'mock-order-2', serverLookup: true, trustedUserId: 'mock-user-1', resourceOwnerId: 'mock-user-2' },
  terms: ['IDOR', 'BOLA'], threat: 'Object identifier tampering', protectedAsset: 'Object จำลองของผู้ใช้อื่น',
  decision: 'โหลด resource ที่ Server แล้วตรวจเจ้าของทุกครั้ง', boundary: 'Backend object access layer', contexts,
})

export const rbacConcept = createPolicyConcept({
  id: 'rbac', chapterId: 'authorization', title: 'Role-Based Access Control', functionBase: 'checkRolePermission', previewFamily: preview,
  secureExpression: 'input.roleKnown === true && Array.isArray(input.permissions) && input.permissions.includes(input.action)',
  allowInput: { role: 'editor', roleKnown: true, permissions: ['read', 'write'], action: 'write' },
  denyInput: { role: 'viewer', roleKnown: true, permissions: ['read'], action: 'delete' },
  terms: ['RBAC', 'Least Privilege'], threat: 'Privilege escalation', protectedAsset: 'คำสั่งสำคัญจำลอง',
  decision: 'อนุญาตเฉพาะ action ที่ role ที่รู้จักได้รับสิทธิ์', boundary: 'Backend permission service', contexts,
})

export const tenantIsolationConcept = createPolicyConcept({
  id: 'tenant-isolation', chapterId: 'authorization', title: 'Tenant Isolation', functionBase: 'checkTenantBoundary', previewFamily: preview,
  secureExpression: 'input.tenantFromToken === true && input.trustedTenantId === input.recordTenantId',
  allowInput: { tenantFromToken: true, trustedTenantId: 'mock-tenant-a', recordTenantId: 'mock-tenant-a' },
  denyInput: { tenantFromToken: true, trustedTenantId: 'mock-tenant-a', recordTenantId: 'mock-tenant-b' },
  terms: ['Multi-Tenancy', 'Tenant Boundary'], threat: 'Cross-tenant data access', protectedAsset: 'ข้อมูล tenant จำลอง',
  decision: 'กรองทุก record ด้วย tenant จาก trusted identity', boundary: 'Backend data access layer', contexts,
})

export const fieldAuthorizationConcept = createPolicyConcept({
  id: 'field-authorization', chapterId: 'authorization', title: 'Field-Level Authorization', functionBase: 'checkAllowedFields', previewFamily: preview,
  secureExpression: 'Array.isArray(input.requestedFields) && input.requestedFields.every((field) => input.allowedFields.includes(field))',
  allowInput: { requestedFields: ['displayName', 'timezone'], allowedFields: ['displayName', 'timezone'] },
  denyInput: { requestedFields: ['displayName', 'isAdmin'], allowedFields: ['displayName', 'timezone'] },
  terms: ['Field Allowlist', 'Mass Assignment'], threat: 'Mass assignment and sensitive field write', protectedAsset: 'ฟิลด์สิทธิ์สูงจำลอง',
  decision: 'ยอมรับเฉพาะฟิลด์ใน allowlist ของ role', boundary: 'Backend update service', contexts,
})

export const authorizationConcepts = Object.freeze([
  ownershipConcept, idorConcept, rbacConcept, tenantIsolationConcept, fieldAuthorizationConcept,
])