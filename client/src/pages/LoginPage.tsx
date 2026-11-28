import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Heading, Text, TextInput } from '@astryxdesign/core';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: unknown) {
      const responseError = (err as { response?: { data?: { error?: unknown } } })
        .response?.data?.error;
      setError(typeof responseError === 'string'
        ? responseError
        : 'Sign-in failed. Check your email and password, then try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen items-stretch px-4 py-5 sm:px-8 sm:py-8 lg:grid-cols-2 lg:gap-12 lg:px-12">
      <section className="mx-auto flex w-full max-w-6xl flex-col lg:col-span-2 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
        <header className="flex min-h-48 flex-col justify-between py-4 sm:min-h-64 lg:min-h-96 lg:py-10">
          <Link to="/login" className="inline-flex min-h-11 w-fit items-center gap-3 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
            <strong aria-hidden="true" className="grid size-10 place-items-center rounded-full border border-current font-mono text-sm">C</strong>
            <Text type="label" className="text-lg">Cynora</Text>
          </Link>
          <section className="max-w-xl py-10 lg:py-0">
            <Text type="label" color="secondary" className="uppercase tracking-widest">Show office</Text>
            <Heading level={1} className="mt-4 max-w-lg text-5xl leading-tight sm:text-6xl">
              The art of canine competition.
            </Heading>
            <Text type="large" color="secondary" className="mt-5 max-w-md">
              A considered workspace for the people who bring each show to the ring.
            </Text>
            <Text type="code" color="secondary" className="mt-12 block tracking-widest">CYNORA / SHOW OFFICE</Text>
          </section>
        </header>

        <Card padding={6} className="mx-auto w-full max-w-md lg:justify-self-end">
          <header className="mb-8">
            <Text type="label" color="secondary" className="uppercase tracking-widest">Welcome back</Text>
            <Heading level={2} className="mt-2 text-3xl">Sign in</Heading>
            <Text type="body" color="secondary" className="mt-2">Use your Cynora account to continue.</Text>
          </header>

          {error && (
            <section className="mb-5 rounded-md border border-[var(--color-border-error)] bg-[var(--color-error-muted)] p-3 text-[var(--color-text-error)]" role="alert" aria-live="assertive">
              {error}
            </section>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-5" aria-busy={loading}>
            <TextInput
              type="email"
              label="Email address"
              htmlName="email"
              autoComplete="username"
              value={email}
              onChange={setEmail}
              isRequired
            />
            <TextInput
              type="password"
              label="Password"
              htmlName="password"
              autoComplete="current-password"
              value={password}
              onChange={setPassword}
              isRequired
            />
            <Button
              type="submit"
              label={loading ? 'Signing in…' : 'Sign in'}
              variant="primary"
              size="lg"
              width="100%"
              isLoading={loading}
              isDisabled={loading}
              className="mt-2"
            />
          </form>
          <Text type="supporting" color="secondary" className="mt-6 block">
            Access is managed by your show administrator.
          </Text>
        </Card>
        <footer className="mt-8 border-t border-[var(--color-border-emphasized)] pt-4 lg:col-span-2">
          <Text type="supporting" color="secondary">Cynora · The art of canine competition</Text>
        </footer>
      </section>
    </main>
  );
}

