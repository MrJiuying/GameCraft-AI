import { Handle, Position } from 'reactflow';
import { Layers, Settings2 } from 'lucide-react';

export default function SkillNode({ data }: { data: any }) {
  return (
    <div className="bg-[#1e2128] border border-slate-700 rounded-lg shadow-2xl w-64 text-slate-200 overflow-hidden">
      {/* 连线圆点：输入口 */}
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-blue-500 border-none" />

      {/* 头部：显示组件名 */}
      <div className="bg-slate-800/80 p-2 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers size={14} className="text-blue-400" />
          <span className="font-bold text-xs truncate uppercase tracking-wider">{data.label}</span>
        </div>
        <Settings2 size={14} className="text-slate-500" />
      </div>

      {/* 主体：动态参数区 */}
      <div className="p-3 space-y-3 bg-[#161920]/50">
        {data.params && Object.entries(data.params).map(([key, val]) => (
          <div key={key} className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] text-slate-500 font-mono uppercase">{key}</label>
              <span className="text-[9px] text-blue-500/50 italic">export</span>
            </div>
            <input
              type={typeof val === 'number' ? 'number' : 'text'}
              defaultValue={String(val)}
              className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-blue-100 outline-none focus:border-blue-500/50 transition-all"
            />
          </div>
        ))}
        {(!data.params || Object.keys(data.params).length === 0) && (
          <div className="text-[10px] text-slate-600 text-center py-2">无对外暴露参数</div>
        )}
      </div>

      {/* 连线圆点：输出口 */}
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-emerald-500 border-none" />
    </div>
  );
}