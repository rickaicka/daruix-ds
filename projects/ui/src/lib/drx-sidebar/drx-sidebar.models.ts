export interface DrxSidebarFeature {
  id: string;
  label: string;
  route: string;
  icon?: string;
  disabled?: boolean;
}

export interface DrxSidebarCategory {
  id: string;
  label: string;
  icon?: string;
  features: readonly DrxSidebarFeature[];
}

export interface DrxSidebarModule {
  id: string;
  label: string;
  icon: string;
  route?: string;
  categories: readonly DrxSidebarCategory[];
}

export interface DrxSidebarSelection {
  module: DrxSidebarModule;
  category: DrxSidebarCategory | null;
  feature: DrxSidebarFeature | null;
  route: string;
}

export interface DrxSidebarActivePath {
  module: DrxSidebarModule;
  category: DrxSidebarCategory | null;
  feature: DrxSidebarFeature | null;
}
