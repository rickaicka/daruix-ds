import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';

import { DrxSidenavComponent } from './sidenav.component';

const meta: Meta<DrxSidenavComponent> = {
  title: 'Overlay/Sidenav',
  component: DrxSidenavComponent,
  decorators: [moduleMetadata({ imports: [DrxSidenavComponent] })],
  args: {
    open: true,
    title: 'Configuração da planilha',
    subtitle: 'Edite os parâmetros antes de aplicar.',
    position: 'right',
  },
};

export default meta;
type Story = StoryObj<DrxSidenavComponent>;

export const Default: Story = {};

export const Wide: Story = {
  args: {
    width: '860px',
  },
};
