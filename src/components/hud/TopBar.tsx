import {
  BookOpen,
  Grid,
  Moon,
  NotebookPen,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type { BookDiscipline } from '../../data/catalog';
import type { CameraPreset } from '../../scene/CameraRig';

export type DisciplineFilter = 'Todos' | BookDiscipline;

interface TopBarProps {
  theme: 'day' | 'night';
  viewMode: '3d' | '2d';
  webglSupported: boolean;
  searchQuery: string;
  disciplineFilter: DisciplineFilter;
  cameraPreset: CameraPreset;
  notesCount: number;
  isInspecting: boolean;
  onToggleTheme: () => void;
  onToggleViewMode: () => void;
  onSearchChange: (q: string) => void;
  onFilterChange: (filter: DisciplineFilter) => void;
  onCameraPresetChange: (preset: CameraPreset) => void;
  onOpenGlobalNotes: () => void;
}

const DISCIPLINES: DisciplineFilter[] = ['Todos', 'Sociologia', 'Política', 'História'];

const CAMERA_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'overview', label: 'Visão Geral' },
  { id: 'Sociologia', label: 'Sociologia' },
  { id: 'Política', label: 'Política' },
  { id: 'História', label: 'História' },
];

export function TopBar({
  theme,
  viewMode,
  webglSupported,
  searchQuery,
  disciplineFilter,
  cameraPreset,
  notesCount,
  isInspecting,
  onToggleTheme,
  onToggleViewMode,
  onSearchChange,
  onFilterChange,
  onCameraPresetChange,
  onOpenGlobalNotes,
}: TopBarProps) {
  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 p-3 sm:p-5">
        <div className="pointer-events-auto mx-auto flex max-w-7xl flex-col gap-3 rounded-2xl px-4 py-3 shadow-lg glass-panel md:flex-row md:items-center md:justify-between">
          {/* Marca editorial */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amberWarm-day/15 text-amberWarm-day dark:bg-amberWarm-night/15 dark:text-amberWarm-night">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-serif text-lg font-bold leading-tight tracking-tight sm:text-xl">
                  Biblioteca Pensadores 3D
                </h1>
                <p className="text-xs text-charcoalWarm/70 dark:text-ivorySoft/70">
                  Coleção Grandes Cientistas Sociais • 11 volumes
                </p>
              </div>
            </div>

            {/* Ações rápidas mobile */}
            <div className="flex items-center gap-1.5 md:hidden">
              <button
                type="button"
                onClick={onOpenGlobalNotes}
                aria-label="Abrir Meu Fichamento"
                className="relative flex h-9 items-center gap-1.5 rounded-xl border border-oak/20 px-2.5 text-xs font-medium transition hover:bg-oak/10 dark:border-amberWarm-night/25 dark:hover:bg-amberWarm-night/15"
              >
                <NotebookPen className="h-4 w-4" />
                <span>{notesCount}</span>
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'day' ? 'Ativar Modo Noite' : 'Ativar Modo Dia'}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-oak/20 transition hover:bg-oak/10 dark:border-amberWarm-night/25 dark:hover:bg-amberWarm-night/15"
              >
                {theme === 'day' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Busca + Filtros */}
          <div className="flex flex-1 flex-wrap items-center justify-center gap-2 md:max-w-2xl">
            <div className="relative min-w-[190px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoalWarm/55 dark:text-ivorySoft/55" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar pensador ou organizador..."
                aria-label="Buscar por pensador, título ou organizador"
                className="w-full rounded-xl border border-oak/25 bg-white/60 py-1.5 pl-9 pr-8 text-sm outline-none transition placeholder:text-charcoalWarm/50 focus:border-amberWarm-day dark:border-amberWarm-night/25 dark:bg-black/30 dark:placeholder:text-ivorySoft/45 dark:focus:border-amberWarm-night"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-charcoalWarm/60 hover:text-charcoalWarm dark:text-ivorySoft/60 dark:hover:text-ivorySoft"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filtrar por disciplina">
              {DISCIPLINES.map((disc) => {
                const active = disciplineFilter === disc;
                return (
                  <button
                    key={disc}
                    type="button"
                    onClick={() => onFilterChange(disc)}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-amberWarm-day text-white shadow-sm dark:bg-amberWarm-night dark:text-nocturne'
                        : 'text-charcoalWarm/75 hover:bg-oak/10 dark:text-ivorySoft/80 dark:hover:bg-amberWarm-night/10'
                    }`}
                  >
                    {disc}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controles desktop */}
          <div className="hidden items-center gap-2 md:flex">
            {webglSupported && (
              <button
                type="button"
                onClick={onToggleViewMode}
                title={
                  viewMode === '3d'
                    ? 'Alternar para Catálogo 2D acessível'
                    : 'Voltar para Estante 3D'
                }
                className="flex items-center gap-1.5 rounded-xl border border-oak/25 px-3 py-1.5 text-xs font-semibold transition hover:bg-oak/10 dark:border-amberWarm-night/25 dark:hover:bg-amberWarm-night/10"
              >
                {viewMode === '3d' ? (
                  <>
                    <Grid className="h-3.5 w-3.5" />
                    <span>Catálogo 2D</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Estante 3D</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onOpenGlobalNotes}
              className="flex items-center gap-1.5 rounded-xl border border-oak/25 px-3 py-1.5 text-xs font-semibold transition hover:bg-oak/10 dark:border-amberWarm-night/25 dark:hover:bg-amberWarm-night/10"
            >
              <NotebookPen className="h-3.5 w-3.5 text-amberWarm-day dark:text-amberWarm-night" />
              <span>Meu Fichamento</span>
              {notesCount > 0 && (
                <span className="rounded-full bg-amberWarm-day/20 px-1.5 py-0.5 font-mono text-[11px] text-amberWarm-day dark:bg-amberWarm-night/20 dark:text-amberWarm-night">
                  {notesCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'day' ? 'Ativar Modo Noite' : 'Ativar Modo Dia'}
              title={theme === 'day' ? 'Ativar Modo Noite' : 'Ativar Modo Dia'}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-oak/25 transition hover:bg-oak/10 dark:border-amberWarm-night/25 dark:hover:bg-amberWarm-night/10"
            >
              {theme === 'day' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Barra inferior de presets de câmera (apenas no modo 3D sem inspeção) */}
      {viewMode === '3d' && !isInspecting && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex flex-col items-center gap-2 px-4">
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-2xl px-3 py-2 shadow-lg glass-panel">
            <span className="hidden px-2 text-[11px] font-medium uppercase tracking-wider text-charcoalWarm/60 dark:text-ivorySoft/60 sm:inline">
              Enquadramento
            </span>
            {CAMERA_PRESETS.map((p) => {
              const active = cameraPreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onCameraPresetChange(p.id)}
                  className={`rounded-xl px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-amberWarm-day text-white dark:bg-amberWarm-night dark:text-nocturne'
                      : 'text-charcoalWarm/80 hover:bg-oak/10 dark:text-ivorySoft/80 dark:hover:bg-amberWarm-night/10'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
            {webglSupported && (
              <button
                type="button"
                onClick={onToggleViewMode}
                className="rounded-xl border border-oak/25 px-2.5 py-1 text-xs font-medium md:hidden dark:border-amberWarm-night/25"
              >
                Modo 2D
              </button>
            )}
          </div>
          <p className="rounded-full px-3 py-1 text-[11px] font-medium text-charcoalWarm/75 glass-panel dark:text-ivorySoft/75">
            Passe o cursor nas lombadas e clique em um volume para inspecionar em 360° e ler
          </p>
        </div>
      )}
    </>
  );
}
