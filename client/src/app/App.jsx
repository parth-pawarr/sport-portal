import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';

export default function App() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-12">
      <Card className="w-full">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-700">
          K.K. Wagh Institute
        </p>
        <h1 className="mt-3 text-3xl font-bold text-ink">Sports Portal</h1>
        <p className="mt-3 max-w-xl text-slate-600">
          The shared application foundation is ready.
        </p>
        <Button className="mt-6">Get started</Button>
      </Card>
    </main>
  );
}
