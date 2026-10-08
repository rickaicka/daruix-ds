export type DrxTabState = 'default' | 'completed';

export interface DrxTabItem {
  /** Identificador estável usado no two-way binding. */
  id: string;

  /** Texto apresentado ao usuário. */
  label: string;

  /** Nome de um ícone registrado no HubIconComponent. */
  icon?: string;

  /** Contador ou texto curto exibido ao lado do label. */
  badge?: string | number;

  /** Prefixo visual opcional, como número da etapa. */
  prefix?: string | number;

  /** Estado complementar da aba. */
  state?: DrxTabState;

  /** Impede foco e seleção da aba. */
  disabled?: boolean;

  /** ID do painel controlado pela aba. */
  ariaControls?: string;
}

export type DrxTabsSize = 'small' | 'medium';

export type DrxTabsVariant = 'tabs' | 'steps';
