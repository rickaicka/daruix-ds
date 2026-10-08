# DrxTabs

Navegação genérica e controlada por abas. O componente apresenta somente a
barra de navegação; a tela consumidora controla qual painel será renderizado.

```ts
import { Component, signal } from '@angular/core';
import { DrxTabItem, TabsComponent } from '@daruix/hub-ui';

@Component({
  standalone: true,
  imports: [TabsComponent],
  templateUrl: './cliente.html',
})
export class ClienteComponent {
  readonly activeTab = signal<string | null>('cadastro');

  readonly tabs: readonly DrxTabItem[] = [
    {
      id: 'cadastro',
      label: 'Cadastro',
      icon: 'clipboard-list',
      ariaControls: 'painel-cadastro',
    },
    {
      id: 'contatos',
      label: 'Contatos',
      icon: 'package',
      badge: 2,
      ariaControls: 'painel-contatos',
    },
  ];
}
```

```html
<drx-tabs [tabs]="tabs" [(activeId)]="activeTab" ariaLabel="Seções do cliente" />

@switch (activeTab()) { @case ('cadastro') {
<section id="painel-cadastro" role="tabpanel">
  <!-- formulário principal -->
</section>
} @case ('contatos') {
<section id="painel-contatos" role="tabpanel">
  <!-- contatos do cliente -->
</section>
} }
```

## API

| Propriedade | Tipo                    | Padrão               | Descrição                          |
| ----------- | ----------------------- | -------------------- | ---------------------------------- |
| `tabs`      | `readonly DrxTabItem[]` | obrigatório          | Abas disponíveis.                  |
| `activeId`  | `string \| null`        | `null`               | Aba ativa; suporta `[(activeId)]`. |
| `size`      | `'small' \| 'medium'`   | `'medium'`           | Altura e densidade.                |
| `stretch`   | `boolean`               | `false`              | Distribui as abas igualmente.      |
| `ariaLabel` | `string`                | `Navegação por abas` | Nome acessível do tablist.         |
| `tabChange` | `Output<DrxTabItem>`    | —                    | Emite o objeto selecionado.        |

As teclas `ArrowLeft`, `ArrowRight`, `Home` e `End` alteram a seleção e ignoram
abas desabilitadas.
