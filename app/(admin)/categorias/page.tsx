'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Plus, Pencil, Trash2, Check, X, Tag } from 'lucide-react';

export default function CategoriasPage() {
  const qc = useQueryClient();
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [error, setError] = useState('');

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll().then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: () => categoriesApi.create(newName.trim()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      setNewName('');
      setError('');
    },
    onError: (err: any) => setError(err.response?.data?.message ?? 'Error al crear'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      categoriesApi.update(id, name),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      setEditingId(null);
    },
    onError: (err: any) => setError(err.response?.data?.message ?? 'Error al actualizar'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => categoriesApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
    onError: (err: any) => alert(err.response?.data?.message ?? 'No se puede eliminar'),
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Categorías</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Gestiona las categorías del inventario
        </p>
      </div>

      {/* Nueva categoría */}
      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newName.trim()) return;
            createMutation.mutate();
          }}
          className="flex gap-3"
        >
          <Input
            id="newCategory"
            placeholder="Nombre de la nueva categoría"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="flex-1"
            error={error || undefined}
          />
          <Button type="submit" loading={createMutation.isPending} className="shrink-0">
            <Plus className="h-4 w-4" />
            Agregar
          </Button>
        </form>
      </Card>

      {/* Lista */}
      {isLoading ? (
        <div className="flex justify-center py-10">
          <div className="h-6 w-6 rounded-full border-2 border-[var(--accent-primary)] border-t-transparent animate-spin" />
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] overflow-hidden">
          {categories.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-[var(--text-secondary)]">
              <Tag className="h-10 w-10 mb-2 opacity-30" />
              <p className="text-sm">No hay categorías</p>
            </div>
          ) : (
            categories.map((cat, idx) => (
              <div
                key={cat.id}
                className={`flex items-center gap-3 px-4 py-3 border-b border-[var(--border)] last:border-0 transition-colors hover:bg-[var(--bg-elevated)] ${
                  idx % 2 === 0 ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-base)]'
                }`}
              >
                {editingId === cat.id ? (
                  <>
                    <input
                      className="flex-1 rounded-lg border border-[var(--accent-primary)] bg-[var(--bg-elevated)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:outline-none"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      autoFocus
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-[var(--accent-secondary)]"
                      onClick={() => updateMutation.mutate({ id: cat.id, name: editName })}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => setEditingId(null)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <>
                    <span className="flex-1 text-sm text-[var(--text-primary)]">{cat.name}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => { setEditingId(cat.id); setEditName(cat.name); }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-[var(--accent-danger)]"
                      onClick={() => {
                        if (confirm(`¿Eliminar categoría "${cat.name}"?`)) {
                          deleteMutation.mutate(cat.id);
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
