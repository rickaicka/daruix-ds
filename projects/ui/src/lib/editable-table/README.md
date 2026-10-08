# DrxEditableTable

Tabela para inclusão e edição de itens em linha. Ela complementa o
`DrxDataTableComponent`: a data table continua responsável por consulta,
filtros, ordenação e paginação; a editable table é usada dentro de formulários.

## Comportamento de teclado

- `drxEditableNextOnEnter`: Enter avança para o próximo editor;
- `drxEditableCommitOnEnter`: Enter valida e confirma a linha;
- Enter sem marcador continua pertencendo ao controle, como no autocomplete;
- Escape cancela o rascunho ou a edição, exceto enquanto um controle informa
  `aria-expanded="true"`;
- após confirmar, o foco retorna a `drxEditableAutofocus`.

Os editores padrão recebem esses marcadores automaticamente: o último campo
editável confirma e os anteriores avançam.

## Uso básico

```html
<drx-editable-table
  ariaLabel="Itens da composição"
  [columns]="columns"
  [(rows)]="items"
  [(draft)]="draft"
  [rowKey]="rowKey"
  [createDraft]="createDraft"
  [toDraft]="toDraft"
  [createRow]="createRow"
  [updateRow]="updateRow"
  [validate]="validateDraft"
  [findDuplicate]="findDuplicate"
  duplicateStrategy="replace"
  (rowRemoved)="onRowRemoved($event)"
/>
```

```ts
readonly columns: readonly DrxEditableTableColumn<Item, ItemDraft>[] = [
  {
    key: 'description',
    label: 'Item',
    value: (row) => row.description,
    editor: 'text',
    width: '40%',
  },
  {
    key: 'quantity',
    label: 'Quantidade',
    value: (row) => row.quantity,
    editor: 'number',
    min: 0.0001,
    step: 'any',
  },
];
```

## Editor com autocomplete

Importe, junto ao componente:

```ts
imports: [
  DrxEditableTableComponent,
  DrxEditableCellDefDirective,
  DrxEditableEditorDefDirective,
  DrxEditableAutofocusDirective,
  DrxEditableNextOnEnterDirective,
  DrxEditableCommitOnEnterDirective,
];
```

Projete o editor apenas na coluna que precisa de comportamento específico:

```html
<drx-editable-table ...>
  <ng-template drxEditableEditor="description" let-draft let-patch="patch">
    <drx-autocomplete
      drxEditableAutofocus
      [search]="searchSupplies"
      [displayWith]="displaySupply"
      [identifyBy]="identifySupply"
      [value]="draft.supply"
      (selected)="patch({ supply: $event })"
      (cleared)="patch({ supply: null })"
    />
  </ng-template>

  <ng-template drxEditableEditor="quantity" let-draft let-patch="patch">
    <input
      drxEditableNextOnEnter
      type="number"
      min="0.0001"
      step="any"
      [value]="draft.quantity ?? ''"
      (input)="patch({ quantity: parseNumber($event) })"
    />
  </ng-template>

  <ng-template drxEditableEditor="unitValue" let-draft let-patch="patch">
    <input
      drxEditableCommitOnEnter
      type="number"
      min="0"
      step="0.01"
      [value]="draft.unitValue ?? ''"
      (input)="patch({ unitValue: parseNumber($event) })"
    />
  </ng-template>
</drx-editable-table>
```

## Duplicidades

`findDuplicate` identifica uma linha equivalente. `duplicateStrategy` define o
resultado:

| Estratégia | Resultado                                                |
| ---------- | -------------------------------------------------------- |
| `allow`    | Insere outra linha.                                      |
| `reject`   | Mantém o rascunho e mostra erro.                         |
| `replace`  | Atualiza a linha encontrada usando `updateRow`.          |
| `merge`    | Usa `mergeRow`, ou `updateRow` se ele não foi informado. |

Ao editar uma linha, transformar sua identidade na identidade de outra linha é
sempre bloqueado para evitar remoção ou fusão silenciosa de dados.

## Validação

O callback retorna erros indexados pela chave da coluna:

```ts
readonly validateDraft = (draft: ItemDraft): DrxEditableValidationErrors => ({
  ...(!draft.supply ? { description: 'Selecione um item.' } : {}),
  ...(draft.quantity === null || draft.quantity <= 0
    ? { quantity: 'A quantidade deve ser maior que zero.' }
    : {}),
});
```

O componente mantém a linha aberta, apresenta as mensagens e foca o primeiro
campo inválido.

## Responsividade

- `responsiveLayout="scroll"`: mantém a tabela e permite rolagem horizontal;
- `responsiveLayout="stack"`: abaixo de 800 px transforma cada linha em bloco
  com o nome da coluna ao lado do valor.
