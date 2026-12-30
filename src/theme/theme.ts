export const colors = {
  bg:'#0B1026', card:'#171E3D', card2:'#1F2850', text:'#FFFFFF', muted:'#A8B0D8',
  primary:'#7C3AED', secondary:'#06B6D4', accent:'#F59E0B', success:'#22C55E',
  danger:'#EF4444', pink:'#EC4899', border:'#2A3566'
};
export const themes = {
  midnight:{...colors},
  ocean:{...colors,bg:'#04202E',card:'#07344A',primary:'#0891B2',secondary:'#22D3EE'},
  sunset:{...colors,bg:'#2A0E1E',card:'#3D1530',primary:'#EC4899',secondary:'#F59E0B'},
  forest:{...colors,bg:'#071F14',card:'#0E2E1F',primary:'#16A34A',secondary:'#84CC16'},
  light:{bg:'#F6F7FF',card:'#FFFFFF',card2:'#EEF0FF',text:'#111827',muted:'#5B6478',primary:'#7C3AED',secondary:'#0891B2',accent:'#F59E0B',success:'#16A34A',danger:'#DC2626',pink:'#EC4899',border:'#E2E5F5'}
};
export type ThemeName = keyof typeof themes;
export const fontOptions = ['System','Poppins','Inter','Nunito'] as const;
