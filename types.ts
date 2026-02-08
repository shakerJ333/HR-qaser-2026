
import React from 'react';

export interface InternalTransferRecord {
  id: number;
  name: string;
  ministerialId: string;
  job: string;
  specialization: string;
  originSchool: string;
  destinationSchool: string;
  startDate: string;
}

export type MenuCategory = 
  | 'dashboard'
  | 'internal_transfer'
  | 'external_transfer'
  | 'incoming_external'
  | 'birth_prediction'
  | 'service_purchase'
  | 'unpaid_leave'
  | 'assignment'
  | 'death'
  | 'resignation'
  | 'job_loss'
  | 'retirees';

export interface MenuItem {
  id: MenuCategory;
  label: string;
  icon: React.ReactNode;
  color?: string;
}
