import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { googleLogout, useGoogleLogin } from "@react-oauth/google";
import Field from "../components/Field";
import { Button } from "../components/Button";
import AuthAside from "../components/AuthAside";
import { googleSignIn, signup, toApiFailure } from "../lib/api";
import { GOOGLE_CLIENT_ID } from "../lib/config";
import { useAuth } from "../context/AuthProvider";

const SignUpPage = () => {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (username.trim().length < 3) {
      setFormError("Username needs at least 3 characters.");
      return;
    }
    if (password.length < 6) {
      setFormError("Password needs at least 6 characters.");
      return;
    }

    setPending(true);
    try {
      const session = await signup(username.trim(), email.trim(), password);
      if (session) {
        signIn(session.token, session.user);
        toast.success("Account created", { description: "You're signed in." });
        navigate("/home", { replace: true });
      } else {
        toast.success("Account created", { description: "Sign in to start." });
        navigate("/login", { replace: true });
      }
    } catch (cause) {
      const failure = await toApiFailure(cause);
      setFormError(failure.message);
      toast.error("Could not create the account", { description: failure.message });
    } finally {
      setPending(false);
    }
  };

  // Implicit flow (the default): the callback receives a credential, which our
  // server exchanges for the app's own JWT.
  const google = useGoogleLogin({
    onSuccess: async (response) => {
      // The implicit flow returns the credential at runtime; the library types
      // don't declare it on TokenResponse, so widen before reading it.
      const credential = (response as { credential?: string }).credential;
      if (!credential) return;
      try {
        const session = await googleSignIn(credential);
        signIn(session.token, session.user);
        navigate("/home", { replace: true });
      } catch (cause) {
        const failure = await toApiFailure(cause);
        setFormError(failure.message);
        googleLogout();
      }
    },
    onError: () => toast.error("Google sign-up cancelled", { description: "Email works instead." }),
  });

  return (
    <div className="grid w-full max-w-[54rem] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="panel p-6 sm:p-8">
        <h1 className="font-display text-h2 text-ink">Create your account</h1>
        <p className="mt-2 text-ink-muted">
          Free to start: 30 images a day, no card.{" "}
          <Link
            to="/login"
            className="text-iris-200 underline decoration-iris-500/50 underline-offset-4 hover:text-iris-300 hover:decoration-iris-400"
          >
            Already registered?
          </Link>
        </p>

        <form onSubmit={submit} className="mt-7 flex flex-col gap-5" noValidate>
          <Field
            id="username"
            label="Username"
            autoComplete="username"
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="how people see your name on the account"
          />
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
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={formError}
            hint={formError ? undefined : "Six characters minimum. There's no reset flow yet."}
          />

          <Button type="submit" size="lg" block disabled={pending}>
            {pending ? "Creating…" : "Create account"}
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
      </div>

      <AuthAside
        sampleIndex={1}
        caption="Free plan"
        points={[
          "30 images a day, 5 a minute — the limits you'll actually feel.",
          "Download the PNGs straight from the browser, no account storage.",
          "Same model and resolution as the paid tiers; headroom is what changes.",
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

export default SignUpPage;
