import { site } from '../data/site';

export default function AccountLinks({ english = false, className = '' }) {
  return (
    <nav
      className={`account-links ${className}`}
      aria-label={english ? 'Your account' : 'Sua conta'}
    >
      <a className="account-login" href={site.accountLoginUrl}>
        {english ? 'Log in' : 'Entrar'}
      </a>
      <a className="account-signup" href={site.accountSignupUrl}>
        {english ? 'Create account' : 'Criar conta'}
      </a>
    </nav>
  );
}
