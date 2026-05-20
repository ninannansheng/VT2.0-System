<script setup lang="ts">import { ref } from 'vue';
import { Plus, Delete, Edit, ArrowRight, Refresh, Check, Close } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
interface Strategy {
 id: string;
 name: string;
 type: string;
 description: string;
 params: string;
 status: 'active' | 'inactive';
 createTime: string;
 updateTime: string;
}
const strategies = ref<Strategy[]>([
 {
 id: '1',
 name: 'MA均线策略',
 type: '趋势跟踪',
 description: '基于移动平均线交叉的趋势跟踪策略',
 params: '{"shortPeriod": 10, "longPeriod": 30, "threshold": 0.01}',
 status: 'active',
 createTime: '2024-01-15 10:30:00',
 updateTime: '2024-01-20 15:45:00'
 },
 {
 id: '2',
 name: 'KDJ震荡策略',
 type: '震荡策略',
 description: '基于KDJ指标的震荡交易策略',
 params: '{"kPeriod": 9, "dPeriod": 3, "jPeriod": 3}',
 status: 'active',
 createTime: '2024-01-18 09:00:00',
 updateTime: '2024-01-22 11:20:00'
 },
 {
 id: '3',
 name: '布林带策略',
 type: '突破策略',
 description: '基于布林带突破的交易策略',
 params: '{"period": 20, "sigma": 2}',
 status: 'inactive',
 createTime: '2024-01-20 14:30:00',
 updateTime: '2024-01-21 08:50:00'
 },
 {
 id: '4',
 name: 'MACD策略',
 type: '趋势跟踪',
 description: '基于MACD指标的趋势交易策略',
 params: '{"fastPeriod": 12, "slowPeriod": 26, "signalPeriod": 9}',
 status: 'active',
 createTime: '2024-01-22 16:00:00',
 updateTime: '2024-01-25 10:30:00'
 }
]);
const selectedIds = ref<string[]>([]);
const showForm = ref(false);
const isEditing = ref(false);
const currentStrategy = ref<Partial<Strategy>>({
 name: '',
 type: '',
 description: '',
 params: ''
});
const strategyTypes = [
 { value: '趋势跟踪', label: '趋势跟踪' },
 { value: '震荡策略', label: '震荡策略' },
 { value: '突破策略', label: '突破策略' },
 { value: '套利策略', label: '套利策略' }
];
const defaultParams: Record<string, string> = {
 '趋势跟踪': '{"shortPeriod": 10, "longPeriod": 30}',
 '震荡策略': '{"kPeriod": 9, "dPeriod": 3}',
 '突破策略': '{"period": 20, "sigma": 2}',
 '套利策略': '{"spreadThreshold": 0.01, "hedgeRatio": 1}'
};
function toggleSelect(id: string) {
 const index = selectedIds.value.indexOf(id);
 if (index > -1) {
 selectedIds.value.splice(index, 1);
 }
 else {
 selectedIds.value.push(id);
 }
}
function selectAll() {
 if (selectedIds.value.length === strategies.value.length) {
 selectedIds.value = [];
 }
 else {
 selectedIds.value = strategies.value.map(s => s.id);
 }
}
function deleteSelected() {
 if (selectedIds.value.length === 0) {
 ElMessage.warning('请先选择要删除的策略');
 return;
 }
 strategies.value = strategies.value.filter(s => !selectedIds.value.includes(s.id));
 selectedIds.value = [];
 ElMessage.success('删除成功');
}
function openAddForm() {
 isEditing.value = false;
 currentStrategy.value = {
 name: '',
 type: '',
 description: '',
 params: ''
 };
 showForm.value = true;
}
function openEditForm(strategy: Strategy) {
 isEditing.value = true;
 currentStrategy.value = { ...strategy };
 showForm.value = true;
}
function handleTypeChange(type: string) {
 currentStrategy.value.type = type;
 currentStrategy.value.params = defaultParams[type] || '';
}
function saveStrategy() {
 if (!currentStrategy.value.name || !currentStrategy.value.type) {
 ElMessage.warning('请填写策略名称和类型');
 return;
 }
 const now = new Date().toLocaleString('zh-CN');
 if (isEditing.value && typeof currentStrategy.value.id === 'string') {
 const index = strategies.value.findIndex(s => s.id === currentStrategy.value.id);
 if (index > -1) {
 strategies.value[index] = {
 ...strategies.value[index],
 ...currentStrategy.value,
 updateTime: now
 } as Strategy;
 }
 ElMessage.success('更新成功');
 }
 else {
 const newStrategy: Strategy = {
 id: Date.now().toString(),
 name: currentStrategy.value.name || '',
 type: currentStrategy.value.type || '',
 description: currentStrategy.value.description || '',
 params: currentStrategy.value.params || '',
 status: 'inactive',
 createTime: now,
 updateTime: now
 };
 strategies.value.push(newStrategy);
 ElMessage.success('新增成功');
 }
 showForm.value = false;
}
function toggleStatus(id: string) {
 const strategy = strategies.value.find(s => s.id === id);
 if (strategy) {
 strategy.status = strategy.status === 'active' ? 'inactive' : 'active';
 strategy.updateTime = new Date().toLocaleString('zh-CN');
 ElMessage.success(`策略已${strategy.status === 'active' ? '启用' : '禁用'}`);
 }
}
function deleteStrategy(id: string) {
 strategies.value = strategies.value.filter(s => s.id !== id);
 ElMessage.success('删除成功');
}
function cancelForm() {
 showForm.value = false;
}
</script>

<template>
  <div class="strategy-container">
    <div class="strategy-header">
      <div class="header-title">
        <h2>策略管理</h2>
        <span class="subtitle">配置和管理交易策略</span>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" @click="openAddForm">
          <Plus class="btn-icon" />
          新增策略
        </button>
        <button 
          class="btn btn-danger" 
          @click="deleteSelected"
          :disabled="selectedIds.length === 0"
        >
          <Delete class="btn-icon" />
          批量删除
        </button>
      </div>
    </div>

    <div v-if="showForm" class="form-section">
      <div class="form-header">
        <h3>{{ isEditing ? '编辑策略' : '新增策略' }}</h3>
        <button class="close-btn" @click="cancelForm">
          <Close class="close-icon" />
        </button>
      </div>
      <div class="form-content">
        <div class="form-row">
          <div class="form-item">
            <label>策略名称 *</label>
            <input 
              v-model="currentStrategy.name" 
              type="text" 
              placeholder="请输入策略名称"
            />
          </div>
          <div class="form-item">
            <label>策略类型 *</label>
            <select 
              v-model="currentStrategy.type" 
              @change="handleTypeChange(currentStrategy.type || '')"
            >
              <option value="">请选择策略类型</option>
              <option v-for="type in strategyTypes" :key="type.value" :value="type.value">
                {{ type.label }}
              </option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-item full-width">
            <label>策略描述</label>
            <textarea 
              v-model="currentStrategy.description" 
              placeholder="请输入策略描述"
              rows="3"
            ></textarea>
          </div>
        </div>
        <div class="form-row">
          <div class="form-item full-width">
            <label>策略参数 (JSON格式)</label>
            <textarea 
              v-model="currentStrategy.params" 
              placeholder='{"param1": value, "param2": value}'
              rows="4"
            ></textarea>
          </div>
        </div>
      </div>
      <div class="form-footer">
        <button class="btn btn-secondary" @click="cancelForm">取消</button>
        <button class="btn btn-primary" @click="saveStrategy">
          <Check class="btn-icon" />
          {{ isEditing ? '更新策略' : '保存策略' }}
        </button>
      </div>
    </div>

    <div class="strategy-list">
      <div class="list-header">
        <span class="list-title">策略列表</span>
        <span class="list-count">共 {{ strategies.length }} 条记录</span>
      </div>
      <table class="strategy-table">
        <thead>
          <tr>
            <th>
              <input 
                type="checkbox" 
                :checked="selectedIds.length === strategies.length && strategies.length > 0"
                @change="selectAll"
              />
            </th>
            <th>策略名称</th>
            <th>策略类型</th>
            <th>描述</th>
            <th>状态</th>
            <th>创建时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="strategy in strategies" :key="strategy.id">
            <td>
              <input 
                type="checkbox" 
                :checked="selectedIds.includes(strategy.id)"
                @change="toggleSelect(strategy.id)"
              />
            </td>
            <td class="name-cell">{{ strategy.name }}</td>
            <td>
              <span class="type-tag">{{ strategy.type }}</span>
            </td>
            <td class="desc-cell">{{ strategy.description }}</td>
            <td>
              <span 
                class="status-tag" 
                :class="{ active: strategy.status === 'active', inactive: strategy.status === 'inactive' }"
              >
                {{ strategy.status === 'active' ? '启用' : '禁用' }}
              </span>
            </td>
            <td>{{ strategy.createTime }}</td>
            <td>
              <div class="action-buttons">
                <button class="action-btn edit" @click="openEditForm(strategy)">
                  <Edit class="action-icon" />
                  编辑
                </button>
                <button 
                  class="action-btn" 
                  :class="strategy.status === 'active' ? 'stop' : 'start'"
                  @click="toggleStatus(strategy.id)"
                >
                  <Refresh v-if="strategy.status === 'active'" class="action-icon" />
                  <ArrowRight v-else class="action-icon" />
                  {{ strategy.status === 'active' ? '停止' : '启动' }}
                </button>
                <button class="action-btn delete" @click="deleteStrategy(strategy.id)">
                  <Delete class="action-icon" />
                  删除
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.strategy-container {
  width: 100%;
  height: 100%;
  min-height: calc(100vh - 60px);
  display: flex;
  flex-direction: column;
  background: #0a1628;
}

.strategy-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 25px;
  background: rgba(13, 31, 53, 0.8);
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);

  .header-title {
    h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #fff;
    }
    .subtitle {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.5);
    }
  }

  .header-actions {
    display: flex;
    gap: 12px;
  }

  .btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    border: none;
    transition: all 0.3s ease;

    .btn-icon {
      width: 16px;
      height: 16px;
    }

    &.btn-primary {
      background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%);
      color: #fff;

      &:hover {
        opacity: 0.9;
      }
    }

    &.btn-danger {
      background: rgba(239, 68, 68, 0.2);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: #ef4444;

      &:hover:not(:disabled) {
        background: rgba(239, 68, 68, 0.3);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    &.btn-secondary {
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.7);

      &:hover {
        background: rgba(255, 255, 255, 0.15);
      }
    }
  }
}

.form-section {
  margin: 20px;
  background: rgba(13, 31, 53, 0.8);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
  overflow: hidden;

  .form-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 20px;
    background: rgba(0, 0, 0, 0.2);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);

    h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 500;
      color: #fff;
    }

    .close-btn {
      background: transparent;
      border: none;
      cursor: pointer;
      color: rgba(255, 255, 255, 0.5);

      .close-icon {
        width: 18px;
        height: 18px;
      }

      &:hover {
        color: #fff;
      }
    }
  }

  .form-content {
    padding: 20px;

    .form-row {
      display: flex;
      gap: 20px;
      margin-bottom: 15px;

      &:last-child {
        margin-bottom: 0;
      }
    }

    .form-item {
      flex: 1;

      &.full-width {
        flex: 100%;
      }

      label {
        display: block;
        margin-bottom: 8px;
        font-size: 13px;
        color: rgba(255, 255, 255, 0.7);
      }

      input, select, textarea {
        width: 100%;
        padding: 10px 15px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 8px;
        color: #fff;
        font-size: 13px;
        box-sizing: border-box;

        &::placeholder {
          color: rgba(255, 255, 255, 0.3);
        }

        &:focus {
          outline: none;
          border-color: #00d4ff;
        }
      }

      textarea {
        resize: vertical;
      }
    }
  }

  .form-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    padding: 15px 20px;
    background: rgba(0, 0, 0, 0.1);
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }
}

.strategy-list {
  flex: 1;
  margin: 0 20px 20px;
  display: flex;
  flex-direction: column;

  .list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;

    .list-title {
      font-size: 14px;
      font-weight: 500;
      color: #fff;
    }

    .list-count {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.5);
    }
  }

  .strategy-table {
    flex: 1;
    width: 100%;
    border-collapse: collapse;
    background: rgba(13, 31, 53, 0.8);
    border: 1px solid rgba(0, 212, 255, 0.2);
    border-radius: 12px;
    overflow: hidden;

    th, td {
      padding: 12px 15px;
      text-align: left;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    }

    th {
      background: rgba(0, 0, 0, 0.2);
      color: rgba(255, 255, 255, 0.6);
      font-size: 12px;
      font-weight: 500;
    }

    td {
      color: #fff;
      font-size: 13px;
    }

    .name-cell {
      font-weight: 500;
    }

    .desc-cell {
      max-width: 200px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: rgba(255, 255, 255, 0.7);
    }

    .type-tag {
      padding: 4px 10px;
      background: rgba(139, 92, 246, 0.2);
      border-radius: 4px;
      font-size: 12px;
      color: #8b5cf6;
    }

    .status-tag {
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 12px;

      &.active {
        background: rgba(34, 197, 94, 0.2);
        color: #22c55e;
      }

      &.inactive {
        background: rgba(255, 255, 255, 0.1);
        color: rgba(255, 255, 255, 0.5);
      }
    }

    .action-buttons {
      display: flex;
      gap: 8px;

      .action-btn {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 6px 12px;
        border-radius: 6px;
        font-size: 12px;
        cursor: pointer;
        border: none;
        transition: all 0.3s ease;

        .action-icon {
          width: 14px;
          height: 14px;
        }

        &.edit {
          background: rgba(0, 212, 255, 0.15);
          color: #00d4ff;

          &:hover {
            background: rgba(0, 212, 255, 0.25);
          }
        }

        &.start {
          background: rgba(34, 197, 94, 0.15);
          color: #22c55e;

          &:hover {
            background: rgba(34, 197, 94, 0.25);
          }
        }

        &.stop {
          background: rgba(234, 179, 8, 0.15);
          color: #eab308;

          &:hover {
            background: rgba(234, 179, 8, 0.25);
          }
        }

        &.delete {
          background: rgba(239, 68, 68, 0.15);
          color: #ef4444;

          &:hover {
            background: rgba(239, 68, 68, 0.25);
          }
        }
      }
    }
  }
}
</style>