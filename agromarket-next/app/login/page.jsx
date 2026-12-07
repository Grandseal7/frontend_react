import LoginForm from '@/components/LoginForm';

export const metadata = { title: 'Вход' };

export default function LoginPage() {
  return (
    <section>
      <h1>Вход</h1>
      <LoginForm />
    </section>
  );
}
