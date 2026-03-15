import React, { useState, useCallback, useEffect, useMemo } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  addEdge,
  applyEdgeChanges, 
  applyNodeChanges,
  BackgroundVariant
} from 'reactflow';

import type { 
  Node, 
  Edge, 
  Connection, 
  OnNodesChange, 
  OnEdgesChange, 
  OnConnect 
} from 'reactflow';

import 'reactflow/dist/style.css';
import { apiClient } from './api/client';
import { Box, Layers, Zap, Save } from 'lucide-react';
import SkillNode from './components/SkillNode';


// 1. 注册自定义节点类型
const nodeTypes = {
  skill: SkillNode,
};


function App() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  // 🌟 新增：把平铺的数组按 category 分组
  const groupedSkills = useMemo(() => {
    const groups: Record<string, any[]> = {};
    skills.forEach(skill => {
      // 如果后端没传 category，就归为 "未分类"
      const cat = skill.category || '未分类';
      if (!groups[cat]) {
        groups[cat] = [];
      }
      groups[cat].push(skill);
    });
    return groups;
  }, [skills]);

  useEffect(() => {
    apiClient.getLibrary().then((data: any[]) => setSkills(data));
  }, []);

  const onNodesChange: OnNodesChange = useCallback((changes) => setNodes((nds) => applyNodeChanges(changes, nds)), []);
  const onEdgesChange: OnEdgesChange = useCallback((changes) => setEdges((eds) => applyEdgeChanges(changes, eds)), []);
  const onConnect: OnConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), []);

  // 2. 实现“点击生成节点”
  const addNodeToCanvas = (skill: any) => {
    const newNode: Node = {
      id: `node_${Date.now()}`,
      type: 'skill', // 使用我们注册的自定义类型
      position: { x: 300 + Math.random() * 100, y: 100 + Math.random() * 100 },
      data: { 
        label: skill.alias_zh || skill.name,
        params: skill.export_params // 把后端传来的 JSON 直接塞进去
      },
    };
    setNodes((nds) => nds.concat(newNode));
  };

  // 3. 处理导出逻辑
  const handleExport = async () => {
    if (nodes.length === 0) {
      alert("画布空空如也，请先从左侧拖拽几个组件进来！");
      return;
    }
    
    try {
      console.log("正在发往 GameCraft-AI 编译器 (端口 8001)...");
      const response = await apiClient.exportBlueprint(nodes, edges);
      alert(`🎉 编译成功！\n后端回复: ${response.message}`);
    } catch (error) {
      alert("❌ 编译失败，请检查 GameCraft-AI 的 Python 后端是否已在 8001 端口启动。");
    }
  };

  
  return (
    <div className="flex h-screen w-screen bg-[#0f1115] text-slate-200 overflow-hidden">
      {/* 左侧侧边栏：点击事件绑定 */}
      <aside className="w-72 border-r border-slate-800 bg-[#161920] flex flex-col z-10">
        <div className="p-4 border-b border-slate-800 flex items-center gap-2">
          <Box className="text-blue-500" size={20} />
          <h2 className="font-bold text-lg italic">COMPONENT WAREHOUSE</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {Object.entries(groupedSkills).map(([category, items]) => (
            <div key={category} className="space-y-3">
              {/* 分类标题 */}
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-slate-600"></span>
                {category}
                <span className="text-[10px] bg-slate-800 px-1.5 rounded-md ml-auto">
                  {items.length}
                </span>
              </h3>
              
              {/* 分类下的组件列表 */}
              <div className="space-y-2 pl-2 border-l-2 border-slate-800">
                {items.map(skill => (
                  <div 
                    key={skill.id} 
                    onClick={() => addNodeToCanvas(skill)} 
                    className="p-3 bg-slate-800/40 rounded-lg border border-slate-700 hover:border-blue-500/50 hover:bg-slate-800 cursor-pointer transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-100 text-sm">{skill.alias_zh}</span>
                      <Layers size={14} className="text-slate-600 group-hover:text-blue-400" />
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1 font-mono">{skill.name}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          
          {skills.length === 0 && (
             <div className="text-xs text-slate-500 text-center mt-10">
               仓库为空，请先在后端生成组件
             </div>
          )}
        </div>
      </aside>

      {/* 主画布：注册 nodeTypes */}
      <main className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes} // 👈 关键：告诉 ReactFlow 怎么渲染 'skill' 类型
          fitView
        >
          <Background color="#333" gap={20} variant={BackgroundVariant.Dots} />
          <Controls />
        </ReactFlow>
        
        {/* 顶部操作按钮 */}
        <div className="absolute top-4 right-4 z-10 flex gap-2">
          {/* 👇 给按钮加上 onClick 事件 */}
          <button 
            onClick={handleExport}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded text-xs font-bold flex items-center gap-2 transition-all shadow-lg"
          >
            <Zap size={14} /> EXPORT TO GODOT
          </button>
        </div>
      </main>
    </div>
  );
}

export default App;