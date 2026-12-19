import { ROLES, ROLE_LABEL } from '../lib/constants';

// เฉพาะผู้พัฒนา (admin): จัดการบทบาทและเปิด/ปิดการใช้งาน
export default function UsersTab({ data, currentUserId, actions }) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-stone-500">ไม่สามารถเปลี่ยนบทบาทหรือปิดการใช้งานบัญชีของตัวเองได้</p>

      {data.users.map((u) => {
        const self = u.id === currentUserId;
        return (
          <div key={u.id} className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-semibold">
                  {u.display_name}
                  {self && <span className="text-stone-500"> (คุณ)</span>}
                </p>
                <p className="text-xs text-stone-500">{u.active ? 'ใช้งานอยู่' : 'ปิดใช้งาน'}</p>
              </div>
              <button
                type="button"
                disabled={self}
                onClick={() => actions.setUserActive(u.id, !u.active)}
                className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm disabled:opacity-40"
              >
                {u.active ? 'ปิดใช้งาน' : 'เปิดใช้งาน'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  disabled={self}
                  onClick={() => actions.setUserRole(u.id, r)}
                  className={`rounded-xl py-2 text-sm disabled:opacity-40 ${
                    u.role === r
                      ? 'bg-emerald-600 font-semibold text-white'
                      : 'border border-stone-300 bg-white text-stone-700'
                  }`}
                >
                  {ROLE_LABEL[r]}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
