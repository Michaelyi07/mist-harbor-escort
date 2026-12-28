// 先将 app.mjs 的试航输入接到这里，再替换演示用的逐帧位移。
export function start(level){ /* TODO R1 初态 */ }
export function input(level,state,action){ /* TODO R2、R3 按键与开火 */ }
export function tick(level,state){ /* TODO R2–R6 固定步，碰撞与终态 */ }
export function record(state){ /* TODO R7 导出可重放航迹 */ }
