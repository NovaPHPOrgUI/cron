/**
 * MDUI Cron 表达式生成器 Web Component
 * 
 * 使用方式:
 * <mdui-cron name="cron" value="0 2 * * *"></mdui-cron>
 * 
 * 属性:
 * - name: 表单字段名 (默认: "cron")
 * - value: 初始 Cron 表达式
 * - disabled: 是否禁用
 * 
 * 事件:
 * - change: 值改变时触发
 * 
 * 方法:
 * - getValue(): 获取当前表达式
 * - setValue(cron): 设置表达式
 */
class MduiCron extends HTMLElement {
    static Utils = {
        generate: {
            day: (hour, minute) => `${minute} ${hour} * * *`,
            nDay: (day, hour, minute) => `${minute} ${hour} */${day} * *`,
            nHour: (hour, minute) => `${minute} */${hour} * * *`,
            hour: (minute) => `${minute} */1 * * *`,
            nMinute: (minute) => minute === 0 ? '' : `*/${minute} * * * *`
        },
        describe: {
            day: (h, m) => `每天 ${h}:${String(m).padStart(2, '0')} 执行`,
            nDay: (d, h, m) => `每隔 ${d} 天的 ${h}:${String(m).padStart(2, '0')} 执行`,
            nHour: (h, m) => `每隔 ${h} 小时的第 ${m} 分钟执行`,
            hour: (m) => `每小时的第 ${m} 分钟执行`,
            nMinute: (m) => `每隔 ${m} 分钟执行`
        },
        parse(cron) {
            if (!cron || cron.trim() === '') return null;
            const parts = cron.trim().split(/\s+/);
            if (parts.length < 5) return null;
            const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;

            if (minute.startsWith('*/') && hour === '*' && dayOfMonth === '*') {
                return { mode: 'nMinute', params: { minute: parseInt(minute.substring(2)) } };
            }
            if (hour === '*/1' && dayOfMonth === '*') {
                return { mode: 'hour', params: { minute: parseInt(minute) } };
            }
            if (hour.startsWith('*/') && dayOfMonth === '*') {
                return { mode: 'nHour', params: { hour: parseInt(hour.substring(2)), minute: parseInt(minute) } };
            }
            if (dayOfMonth.startsWith('*/')) {
                return { mode: 'nDay', params: { day: parseInt(dayOfMonth.substring(2)), hour: parseInt(hour), minute: parseInt(minute) } };
            }
            if (dayOfMonth === '*' && month === '*') {
                return { mode: 'day', params: { hour: parseInt(hour), minute: parseInt(minute) } };
            }
            return null;
        }
    };

    static get observedAttributes() {
        return ['value', 'disabled', 'name'];
    }

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this._value = '';
    }

    connectedCallback() {
        this._render();
        this._bindEvents();
        
        const initialValue = this.getAttribute('value');
        if (initialValue) {
            this.setValue(initialValue);
        }
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue === newValue) return;
        
        switch (name) {
            case 'value':
                this.setValue(newValue);
                break;
            case 'disabled':
                this._updateDisabled();
                break;
        }
    }

    _render() {
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                }
                .cron-container {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                }
                .cron-row {
                    display: flex;
                    gap: 16px;
                }
                .cron-row.cols-2 > * {
                    flex: 1;
                }
                .cron-row.cols-3 > * {
                    flex: 1;
                }
                .hidden {
                    display: none !important;
                }
                .cron-preview {
                    font-family: monospace;
                    color: var(--mdui-color-primary, #1976d2);
                    font-size: 14px;
                    padding: 8px;
                    background: var(--mdui-color-surface-variant, #f5f5f5);
                    border-radius: 4px;
                }
                .cron-preview.disabled {
                    color: var(--mdui-color-error, #d32f2f);
                }
            </style>

            <div class="cron-container">
                <mdui-select
                    label="执行频率"
                    class="cron-mode"
                    variant="outlined"
                    required
                >
                    <mdui-menu-item value="-">不启用</mdui-menu-item>
                    <mdui-menu-item value="day">每天执行</mdui-menu-item>
                    <mdui-menu-item value="nDay">每隔N天执行</mdui-menu-item>
                    <mdui-menu-item value="nHour">每隔N小时执行</mdui-menu-item>
                    <mdui-menu-item value="hour">每小时执行</mdui-menu-item>
                    <mdui-menu-item value="nMinute">每隔N分钟执行</mdui-menu-item>
                </mdui-select>

                <!-- 每天执行 -->
                <div class="cron-inputs day-inputs cron-row cols-2 hidden">
                    <mdui-text-field
                        label="小时 (0-23)"
                        class="day-hour"
                        type="number"
                        min="0"
                        max="23"
                        value="2"
                        variant="outlined"
                        helper="每天的几点执行"
                    ></mdui-text-field>
                    <mdui-text-field
                        label="分钟 (0-59)"
                        class="day-minute"
                        type="number"
                        min="0"
                        max="59"
                        value="0"
                        variant="outlined"
                        helper="每小时的第几分钟"
                    ></mdui-text-field>
                </div>

                <!-- 每隔N天执行 -->
                <div class="cron-inputs nDay-inputs cron-row cols-3 hidden">
                    <mdui-text-field
                        label="间隔天数"
                        class="nDay-day"
                        type="number"
                        min="1"
                        max="31"
                        value="1"
                        variant="outlined"
                        helper="每隔几天"
                    ></mdui-text-field>
                    <mdui-text-field
                        label="小时 (0-23)"
                        class="nDay-hour"
                        type="number"
                        min="0"
                        max="23"
                        value="2"
                        variant="outlined"
                    ></mdui-text-field>
                    <mdui-text-field
                        label="分钟 (0-59)"
                        class="nDay-minute"
                        type="number"
                        min="0"
                        max="59"
                        value="0"
                        variant="outlined"
                    ></mdui-text-field>
                </div>

                <!-- 每隔N小时执行 -->
                <div class="cron-inputs nHour-inputs cron-row cols-2 hidden">
                    <mdui-text-field
                        label="间隔小时"
                        class="nHour-hour"
                        type="number"
                        min="1"
                        max="23"
                        value="6"
                        variant="outlined"
                        helper="每隔几小时"
                    ></mdui-text-field>
                    <mdui-text-field
                        label="分钟 (0-59)"
                        class="nHour-minute"
                        type="number"
                        min="0"
                        max="59"
                        value="0"
                        variant="outlined"
                        helper="每小时的第几分钟"
                    ></mdui-text-field>
                </div>

                <!-- 每小时执行 -->
                <div class="cron-inputs hour-inputs hidden">
                    <mdui-text-field
                        label="分钟 (0-59)"
                        class="hour-minute"
                        type="number"
                        min="0"
                        max="59"
                        value="0"
                        variant="outlined"
                        helper="每小时的第几分钟执行"
                    ></mdui-text-field>
                </div>

                <!-- 每隔N分钟执行 -->
                <div class="cron-inputs nMinute-inputs hidden">
                    <mdui-text-field
                        label="间隔分钟"
                        class="nMinute-minute"
                        type="number"
                        min="1"
                        max="59"
                        value="30"
                        variant="outlined"
                        helper="每隔几分钟执行一次"
                    ></mdui-text-field>
                </div>

                <div class="cron-preview">
                    <span class="cron-display">请选择执行频率</span>
                </div>
            </div>
        `;
    }

    _bindEvents() {
        const mode = this.shadowRoot.querySelector('.cron-mode');
        const inputs = this.shadowRoot.querySelectorAll('mdui-text-field[type="number"]');
        
        mode.addEventListener('change', () => this._updateCron());
        inputs.forEach(input => {
            input.addEventListener('input', () => this._updateCron());
            input.addEventListener('change', () => this._updateCron());
        });
    }

    _getValue(className) {
        const input = this.shadowRoot.querySelector(`.${className}`);
        return parseInt(input?.value) || 0;
    }

    _updateCron() {
        const mode = this.shadowRoot.querySelector('.cron-mode').value;
        const display = this.shadowRoot.querySelector('.cron-display');
        const preview = this.shadowRoot.querySelector('.cron-preview');
        
        if (mode=== '-') {
            this._value = '-';
            display.textContent = '已禁用定时任务';
            preview.classList.add('disabled');
            this._triggerChange();
            this._hideAllInputs();
            return;
        }

        preview.classList.remove('disabled');
        this._showInputs(mode);

        let cron = '';
        let desc = '';
        const utils = MduiCron.Utils;

        switch (mode) {
            case 'day':
                cron = utils.generate.day(this._getValue('day-hour'), this._getValue('day-minute'));
                desc = utils.describe.day(this._getValue('day-hour'), this._getValue('day-minute'));
                break;
            case 'nDay':
                cron = utils.generate.nDay(
                    Math.max(1, this._getValue('nDay-day')),
                    this._getValue('nDay-hour'),
                    this._getValue('nDay-minute')
                );
                desc = utils.describe.nDay(
                    Math.max(1, this._getValue('nDay-day')),
                    this._getValue('nDay-hour'),
                    this._getValue('nDay-minute')
                );
                break;
            case 'nHour':
                cron = utils.generate.nHour(
                    Math.max(1, this._getValue('nHour-hour')),
                    this._getValue('nHour-minute')
                );
                desc = utils.describe.nHour(
                    Math.max(1, this._getValue('nHour-hour')),
                    this._getValue('nHour-minute')
                );
                break;
            case 'hour':
                cron = utils.generate.hour(this._getValue('hour-minute'));
                desc = utils.describe.hour(this._getValue('hour-minute'));
                break;
            case 'nMinute':
                cron = utils.generate.nMinute(Math.max(1, this._getValue('nMinute-minute')));
                desc = utils.describe.nMinute(Math.max(1, this._getValue('nMinute-minute')));
                break;
        }

        this._value = cron;
        display.textContent = `${desc} (${cron})`;
        this._triggerChange();
    }

    _hideAllInputs() {
        this.shadowRoot.querySelectorAll('.cron-inputs').forEach(el => el.classList.add('hidden'));
    }

    _showInputs(mode) {
        this._hideAllInputs();
        this.shadowRoot.querySelector(`.${mode}-inputs`)?.classList.remove('hidden');
    }

    _triggerChange() {
        this.dispatchEvent(new CustomEvent('change', {
            detail: { value: this._value },
            bubbles: true,
            composed: true
        }));
    }

    _updateDisabled() {
        const disabled = this.hasAttribute('disabled');
        const inputs = this.shadowRoot.querySelectorAll('mdui-select, mdui-text-field');
        inputs.forEach(input => {
            if (disabled) {
                input.setAttribute('disabled', '');
            } else {
                input.removeAttribute('disabled');
            }
        });
    }

    getValue() {
        return this._value;
    }

    setValue(cron) {
        const parsed = MduiCron.Utils.parse(cron);
        const mode = this.shadowRoot.querySelector('.cron-mode');
        
        if (!parsed) {
            mode.value = '';
            this._updateCron();
            return;
        }

        mode.value = parsed.mode;
        
        Object.keys(parsed.params).forEach(key => {
            const input = this.shadowRoot.querySelector(`.${parsed.mode}-${key}`);
            if (input) input.value = parsed.params[key];
        });
        
        this._updateCron();
    }

    get value() {
        return this._value;
    }

    set value(cron) {
        this.setValue(cron);
    }
}

customElements.define('mdui-cron', MduiCron);
