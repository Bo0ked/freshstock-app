import { useAuth } from './hooks/useAuth';
import { configError } from './lib/supabase';
import LoginPage from './components/LoginPage';
import NoticePage from './components/NoticePage';
import AppShell from './components/AppShell';

// ตัดสินว่าจะแสดงหน้าไหนตามสถานะการล็อกอินและสิทธิ์
export default function App() {
  const auth = useAuth();

  switch (auth.status) {
    case 'config':
      return (
        <NoticePage
          title="ตั้งค่าไม่ครบ"
          message="กรุณาคัดลอก .env.example เป็น .env.local แล้วใส่ค่า Supabase"
          detail={configError}
        />
      );
    case 'loading':
      return <NoticePage title="กำลังโหลด" message="กรุณารอสักครู่" />;
    case 'signedOut':
      return <LoginPage onSignIn={auth.signIn} />;
    case 'noProfile':
      return (
        <NoticePage
          title="ยังไม่ได้รับสิทธิ์ใช้งาน"
          message="บัญชีนี้ยังไม่ถูกเพิ่มในระบบ กรุณาแจ้งผู้ดูแลให้เพิ่มบัญชีของคุณ"
          detail={`รหัสผู้ใช้: ${auth.session.user.id}`}
          onSignOut={auth.signOut}
        />
      );
    case 'inactive':
      return (
        <NoticePage
          title="บัญชีถูกปิดใช้งาน"
          message="บัญชีของคุณถูกปิดการใช้งานชั่วคราว กรุณาติดต่อผู้ดูแลระบบ"
          onSignOut={auth.signOut}
        />
      );
    case 'error':
      return (
        <NoticePage
          title="เกิดข้อผิดพลาด"
          message="โหลดข้อมูลโปรไฟล์ไม่สำเร็จ"
          detail={auth.error}
          onRetry={() => window.location.reload()}
          onSignOut={auth.signOut}
        />
      );
    default:
      return (
        <AppShell profile={auth.profile} onSignOut={auth.signOut} onRefreshProfile={auth.refreshProfile} />
      );
  }
}
