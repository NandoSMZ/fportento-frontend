import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings } from 'lucide-react';

export default function ConfiguracionPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Configuración</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Ajustes del sistema
        </p>
      </div>
      <Card className="flex flex-col items-center py-12 text-center">
        <Settings className="h-10 w-10 text-[var(--text-secondary)] opacity-30 mb-3" />
        <p className="text-sm text-[var(--text-secondary)]">Próximamente</p>
      </Card>
    </div>
  );
}
