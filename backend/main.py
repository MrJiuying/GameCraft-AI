import os
import json
import re
import requests
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

# ==========================================
# 1. 基础设置与应用初始化
# ==========================================
app = FastAPI()

# 允许跨域请求，让前端的 5173 端口能顺利访问后端的 8001 端口
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 定义前端传过来的数据结构
class BlueprintPayload(BaseModel):
    nodes: list
    edges: list

# 确保存储 Godot 文件的目录存在
OUTPUT_DIR = "./output_godot"
os.makedirs(OUTPUT_DIR, exist_ok=True)


# ==========================================
# 2. 配置文件加载模块
# ==========================================
CONFIG_FILE = "config.json"

def load_config():
    """加载或初始化配置文件"""
    if not os.path.exists(CONFIG_FILE):
        default_config = {
            "ai": {
                "api_key":"sk-请在这里填入你的DeepSeek_API_Key",
                "base_url":"https://api.deepseek.com/chat/completions1",
                "model":"deepseek-chat"
            }
        }
        with open(CONFIG_FILE, "w", encoding="utf-8") as f:
            json.dump(default_config, f, indent=4, ensure_ascii=False)
        print(f"⚠️ 注意: 已在 backend 目录下自动生成 {CONFIG_FILE}，请填入真实的 API Key 后重启服务！")
        return default_config
        
    with open(CONFIG_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

# 启动时加载配置
app_config = load_config()


# ==========================================
# 3. 核心 API：编译蓝图为 Godot 脚本
# ==========================================
@app.post("/api/v1/compile")
async def compile_godot(payload: BlueprintPayload):
    print(f"\n🚀 [GameCraft 编译器] 收到图纸！节点: {len(payload.nodes)}, 连线: {len(payload.edges)}")
    
    # -------------------------------
    # 步骤 A：组装大模型提示词 (Prompt)
    # -------------------------------
    # 这里的提示词告诉 AI 如何统筹这些分散的组件
    prompt = "你是一个 Godot 4 资深架构师。这是可视化连线面板上的系统蓝图，请生成一个 `GameManager.gd` 脚本统筹这些组件。\n\n"
    prompt += "### 1. 场景组件 (Nodes)\n"
    
    node_map = {}
    for node in payload.nodes:
        label = node.get('data', {}).get('label', '未知组件')
        node_id = node.get('id')
        node_map[node_id] = label
        
        prompt += f"- 组件名: {label} (ID: {node_id})\n"
        params = node.get('data', {}).get('params', {})
        if params:
            prompt += f"  - 参数: {json.dumps(params, ensure_ascii=False)}\n"

    prompt += "\n### 2. 连接关系 (Edges)\n"
    if not payload.edges:
        prompt += "- 各组件独立运行，无直接信号连接。\n"
    else:
        for edge in payload.edges:
            src_label = node_map.get(edge.get('source'), '未知')
            tgt_label = node_map.get(edge.get('target'), '未知')
            prompt += f"- [{src_label}] 的输出 流向了 [{tgt_label}] 的输入\n"

    prompt += "\n### 3. 任务要求\n"
    prompt += "1. 假设这些组件作为子节点挂载在 GameManager 下（例如使用 $NodeName 引用）。\n"
    prompt += "2. 在 _ready() 中根据【参数】初始化它们，并通过 connect() 绑定连线信号。\n"
    prompt += "3. 只输出 GDScript 代码，必须用三个反引号包裹代码块。\n"

    print("========== 正在呼叫 AI 编译器 (请等待 5-10 秒) ==========")
    
    # -------------------------------
    # 步骤 B：调用大模型 API
    # -------------------------------
    try:
         # 获取并清理 Key
        raw_key = app_config["ai"]["api_key"].strip()
        # 强制处理可能的编码问题
        clean_key = raw_key.encode('utf-8').decode('ascii', 'ignore') 
        
        api_url = app_config["ai"]["base_url"].strip()

        print("========== 正在呼叫 AI 编译器 (请等待 5-10 秒) ==========")
        
        response = requests.post(
            api_url,
            headers={
                "Content-Type": "application/json",
                # 确保 Authorization 头只包含 ASCII 字符
                "Authorization": f"Bearer {clean_key}"
            },
            json={
                "model": app_config["ai"]["model"],
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.1
            },
            timeout=60
        )
        response.raise_for_status()
        
        # -------------------------------
        # 步骤 C：解析结果并保存文件
        # -------------------------------
        ai_reply = response.json()['choices'][0]['message']['content']
        
        # 【防御性编程】使用动态生成的反引号来匹配，防止 Markdown 渲染干扰
        # chr(96) 就是反引号 `
        bt = chr(96) * 3
        regex_pattern = rf'{bt}(?:gdscript|GDScript)?\n(.*?)\n{bt}'
        
        match = re.search(regex_pattern, ai_reply, re.DOTALL)
        final_code = match.group(1).strip() if match else ai_reply.strip()

        # 写入本地文件
        file_path = os.path.join(OUTPUT_DIR, "GameManager.gd")
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(final_code)
            
        print(f"✅ Godot 实体生成成功！已保存到 {file_path}")
        
        return {
            "status": "success", 
            "message": f"编译成功！Godot 代码已保存至:\n{file_path}"
        }
        
    except Exception as e:
        error_msg = str(e)
        print(f"❌ 编译出错: {error_msg}")
        return {
            "status": "error", 
            "message": f"AI 编译失败: {error_msg}"
        }


# ==========================================
# 4. 启动入口
# ==========================================
if __name__ == "__main__":
    # 使用 8001 端口启动服务，这是 GameCraft 编辑器的专属编译器后端
    uvicorn.run(app, host="0.0.0.0", port=8001)