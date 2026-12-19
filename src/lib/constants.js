export const ROLES = ['staff', 'owner', 'admin'];

export const ROLE_LABEL = {
  staff: 'พนักงาน',
  owner: 'เจ้าของ',
  admin: 'ผู้พัฒนา',
};

// สิทธิ์แต่ละอย่าง — ต้องสอดคล้องกับตารางในสเปก (ข้อ 3.3) และ RLS ฝั่ง Supabase
export const PERMS = {
  viewLists: ['staff', 'owner', 'admin'],
  editQty: ['staff', 'owner', 'admin'],
  addItem: ['staff', 'owner', 'admin'],
  editItemMeta: ['owner', 'admin'],
  deleteItem: ['owner', 'admin'],
  deleteList: ['owner', 'admin'],
  viewPrices: ['owner', 'admin'],
  viewFinance: ['owner', 'admin'],
  manageUsers: ['admin'],
};

export const can = (role, perm) => Boolean(role) && PERMS[perm].includes(role);

export const TABS = [
  { id: 'dashboard', label: 'ภาพรวม', perm: 'viewFinance' },
  { id: 'check', label: 'เช็กผักเข้า', perm: 'viewLists' },
  { id: 'trend', label: 'แนวโน้มทุน', perm: 'viewFinance' },
  { id: 'users', label: 'ผู้ใช้', perm: 'manageUsers' },
];

export const visibleTabs = (role) => TABS.filter((t) => can(role, t.perm));
