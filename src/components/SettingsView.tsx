import React from 'react';
import { AccountPanel } from './AccountPanel';
import { Page, PageHeader } from './ui';

export const SettingsView: React.FC = () => (
  <Page>
    <PageHeader title="Settings" />
    <AccountPanel />
  </Page>
);
