export default function AuthLayout({ children }) {
  return (
    <div className="auth-fond">
      <div className="auth-cercle" />
      <div className="auth-contenu">{children}</div>
    </div>
  );
}