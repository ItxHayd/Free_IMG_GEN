import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { googleLogout, useGoogleLogin } from "@react-oauth/google";
import Field from "../components/Field";
import { Button } from "../components/Button";
import AuthAside from "../components/AuthAside";
import { googleSignIn, login, toApiFailure } from "../lib/api";
import { GOOGLE_CLIENT_ID } from "../lib/config";
import { useAuth } from "../context/AuthProvider";

const LoginPage = () => {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setPending(true);
    try {
      const session = await login(email.trim(), password);
      signIn(session.token, session.user);
      toast.success("Signed in");
      navigate("/home", { replace: true });
    } catch (cause) {
      const failure = await toApiFailure(cause);
      setFormError(failure.message);
    } finally {
      setPending(false);
    }
  };

  // The ID token goes to our server, which verifies it with Google and hands back our own JWT.
  // No `flow` option: the implicit (default) flow is what returns a credential.
  const google = useGoogleLogin({
    onSuccess: async (response) => {
      // The implicit flow returns the credential at runtime; the library types
      // don't declare it on TokenResponse, so widen before reading it.
      const credential = (response as { credential?: string }).credential;
      if (!credential) {
        toast.error("Google didn't return a credential", { description: "Email works instead." });
        return;
      }
      try {
        const session = await googleSignIn(credential);
        signIn(session.token, session.user);
        toast.success("Signed in with Google");
        navigate("/home", { replace: true });
      } catch (cause) {
        const failure = await toApiFailure(cause);
        setFormError(failure.message);
        googleLogout();
        toast.error("Google sign-in failed", { description: failure.message });
      }
    },
    onError: () => toast.error("Google sign-in cancelled", { description: "Email works instead." }),
  });

  return (
    <div className="grid w-full max-w-[54rem] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="panel p-6 sm:p-8">
        <h1 className="font-display text-h2 text-ink">Sign in</h1>
        <p className="mt-2 text-ink-muted">
          New here?{" "}
          <Link
            to="/signup"
            className="text-iris-200 underline decoration-iris-500/50 underline-offset-4 hover:text-iris-300 hover:decoration-iris-400"
          >
            Create an account
          </Link>
          .
        </p>

        <form onSubmit={submit} className="mt-7 flex flex-col gap-5" noValidate>
          <Field
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />

          <Field
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={formError}
            hint={formError ? undefined : "Six characters minimum, same as sign-up."}
          />

          <Button type="submit" size="lg" block disabled={pending || !email || !password}>
            {pending ? "Checking…" : "Sign in"}
          </Button>
        </form>

        <div className="mt-6 flex items-center gap-3 text-sm text-ink-muted">
          <span aria-hidden="true" className="h-px flex-1 bg-line" />
          or
          <span aria-hidden="true" className="h-px flex-1 bg-line" />
        </div>

        <Button
          variant="ghost"
          size="lg"
          block
          className="mt-5"
          onClick={() => google()}
          disabled={!GOOGLE_CLIENT_ID}
        >
          <GoogleGlyph />
          Continue with Google
        </Button>

        {!GOOGLE_CLIENT_ID && (
          <p className="mt-2 text-sm text-ink-muted">
            Google sign-in needs{" "}
            <code className="rounded bg-surface-raised px-1.5 py-0.5 font-mono text-[0.8rem] text-iris-200">
              VITE_CLIENT_ID
            </code>{" "}
            in the environment. Email sign-in works without it.
          </p>
        )}

        <p className="mt-6 border-t border-line pt-5 text-sm text-ink-muted">
          There's no password reset yet. If you're locked out, create a second account or email{" "}
          <a
            href="mailto:hello@img-gene.app?subject=Account%20help"
            className="text-iris-200 underline decoration-iris-500/50 underline-offset-4 hover:decoration-iris-400"
          >
            hello@img-gene.app
          </a>
          .
        </p>
      </div>

      <AuthAside
        sampleIndex={3}
        caption="Free plan"
        points={[
          "30 images a day, 5 a minute — enforced on the server.",
          "History lives in this tab. Nothing is stored about you.",
          "The token issued here is what the generate call is checked against.",
        ]}
      />
    </div>
  );
};

const GoogleGlyph = () => (
  <svg viewBox="0 0 18 18" aria-hidden="true" className="size-[18px]">
    <path
      fill="#4285F4"
      d="M17.6 9.2c0-.6-.1-1.2-.2-1.7H9v3.3h4.9c-.2 1.1-.9 2-1.8 2.6v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.4z"
    />
    <path
      fill="#34A853"
      d="M9 18c2.4 0 4.5-.8 6-2.2l-2.9-2.2c-.8.5-1.8.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H.9v2.4C2.4 16 5.5 18 9 18z"
    />
    <path fill="#FBBC05" d="M3.9 10.7c-.2-.6-.3-1.2-.3-1.7s.1-1.2.3-1.7V4.9H.9C.3 6 .1 7.4.1 9s.2 3 .8 4.1l3-2.4z" />
    <path
      fill="#EA4335"
      d="M9 3.5c1.3 0 2.5.5 3.4 1.3l2.6-2.6C13.5.9 11.4 0 9 0 5.5 0 2.4 2 .9 4.9l3 2.4C4.6 5.1 6.6 3.5 9 3.5z"
    />
  </svg>
);

export default LoginPage;
