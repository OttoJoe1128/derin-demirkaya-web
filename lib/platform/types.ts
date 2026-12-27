import type {Studio} from '@/lib/studios';

export type Inquiry = {
  id:string; work:string; email:string; message:string; date:string;
  status:'new'|'reserved'|'closed'|'sold';
};
export type Store = {customer?:import('./billing').Customer;linked?:boolean;published?:boolean; version:number; studio:Studio; requests:Inquiry[]};
export type Dashboard = {cloud?:boolean;account:string; stores:Store[]};
export type Command =
  | {action:'profile'; data:Pick<Studio,'name'|'discipline'|'bio'|'logo'>}
  | {action:'journal'; data:Pick<Studio,'issue'|'headline'|'story'>}
  | {action:'work'; data:Studio['works'][number]}
  | {action:'request'; id:string; status:Inquiry['status']};
