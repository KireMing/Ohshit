// ==UserScript==
// @name         系统管理面板
// @namespace    http://tampermonkey.net/
// @version      8.4.0
// @description  系统管理面板
// @icon         https://p3-pc.douyinpic.com/img/aweme-avatar/douyin-user-image-file_d94be463567406ff89d93cbd2c6d4290~c5_300x300.jpeg
// @author       KireMing
// @match        https://backendproenv.aixzu.com/app-pre-auth-order/index*
// @grant        GM_addStyle
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_xmlhttpRequest
// @grant        GM_getTab
// @grant        GM_saveTab
// @grant        GM_getTabs
// @updateURL    https://ghfast.top/https://raw.githubusercontent.com/KireMing/Ohshit/main/Re_System.JS
// @downloadURL  https://ghfast.top/https://raw.githubusercontent.com/KireMing/Ohshit/main/Re_System.JS
// @connect      *
// ==/UserScript==

(function() {
    'use strict';

    try {
        if (localStorage.getItem('OpenBoard') === 'False') {
            return;
        }
    } catch (e) {
        // localStorage 不可用——正常运行脚本
    }

    const CONFIG = {
        API: {
            BASE_URL: 'https://backendproenv.aixzu.com',
            ENDPOINTS: {
                multiRentRisk: '/multi-rent-risk/index',
                v4Risk: '/risk/index-v4',
                legalStatus: '/symbol-risk/index',
                staffRemark: '/order-staff-remark/add',
                riskRemark: '/replenish-audit-data/add-risk-answer',
                riskQuestion: '/replenish-audit-data/show-risk-question',
                mobileUseTime: '/mobile-use-time/search-v2',
                replenishAudit: '/replenish-audit-data/add',
                paylogAllot: '/paylog/allot'
            }
        },
        XPATH: {
            MAIN_PAGE: {
                name: '/html/body/div[2]/div[2]/form/table/tbody/tr[1]/td[3]/p[1]/text()',
                idCard: '/html/body/div[2]/div[2]/form/table/tbody/tr[1]/td[3]/p[6]/span',
                model: '/html/body/div[2]/div[2]/form/table/tbody/tr[1]/td[3]/p[9]/text()',
                orderCountContainer: '/html/body/div[2]/div[2]/form/table/tbody/tr[1]/td[3]',
                productModel: '/html/body/div[2]/div[2]/form/table/tbody/tr[1]/td[4]/p[2]',
                minDownPayment: '/html/body/div[2]/div[2]/form/table/tbody/tr[1]/td[6]/p[5]',
                packageInfo1: '/html/body/div[2]/div[2]/form/table/tbody/tr[1]/td[4]/p[3]',
                packageInfo2: '/html/body/div[2]/div[2]/form/table/tbody/tr[1]/td[4]/p[5]/span',
                shopCategory: '/html/body/div[2]/div[2]/form/table/tbody/tr[1]/td[4]/p[8]',
                link: '/html/body/div[2]/div[2]/form/table/tbody/tr/td[1]/a[1]',
                newChainLink: '/html/body/div[2]/div[2]/form/table/tbody/tr[1]/td[4]',
                valueAddedServiceCheck: '/html/body/div[2]/div[2]/form/table/tbody/tr[1]/td[4]/p[2]'
            },
            MULTI_RENT_PAGE: {
                newRent: '/html/body/div[2]/div/table/tbody/tr[4]/td[2]',
                todayApply: '/html/body/div[2]/div/table/tbody/tr[5]/td[2]',
                day7Apply: '/html/body/div[2]/div/table/tbody/tr[6]/td[2]',
                day30Apply: '/html/body/div[2]/div/table/tbody/tr[7]/td[2]',
                riskLevel: '/html/body/div[2]/div/table/tbody/tr[8]/td[2]'
            },
            V4_RISK_PAGE: {
                v4Risk: '/html/body/div[2]/div/form/table/tbody/tr[2]/td[2]/span[1]/text()'
            },
            LEGAL_PAGE: {
                legalStatus: '/html/body/div[2]/table[1]/tbody/tr/td[4]'
            },
            LINKED_PAGE: {
                phoneCost: '/html/body/div[2]/table[4]/tbody/tr/td[6]/span',
                guidePrice: '/html/body/div[2]/table[4]/tbody/tr/td[4]'
            },
            MOBILE_USE_TIME_PAGE: {
                duration: '/html/body/div[2]/div/table/tbody/tr[2]/td'
            }
        },
        THRESHOLD: {
            overdueWarning: 8,
            offlineWarning: 10,
            overageAge: 50,
            repeatCustomer: 2,
            shopRemarkTruncate: 10,
            modelNameTruncate: 15
        },
        TIME: {
            debounceDelay: 300,
            toastDuration: 3000,
            autoRefreshDelay: 800,
            processCompleteDelay: 2000,
            idCardFetchDelay: 500,
            autoFetchDelay: 100,
            loadTimeout: 30000,
            iframeLoadTimeout: 1000,
            clickDelay: 10
        },
        STORAGE: {
            appearanceKey: 're_appearance_settings',
            autoAgeKey: 're-auto-age-enabled',
            autoFetchKey: 're-auto-fetch-enabled',
            autoContactQueryKey: 're-auto-contact-query-enabled',
            preventRefreshKey: 're-prevent-refresh-enabled',
            zhimaAutoSubmitKey: 're-zhima-auto-submit-enabled',
            liushuiBaoMemoryKey: 're-liushui-bao-memory-enabled',
            liushuiBaoStateKey: 're-liushui-bao-state',
            autoRefreshKey: 're-auto-refresh-enabled',
            autoRoundKey: 're-auto-round-enabled',
            lowPerfKey: 're-low-perf-enabled',
            restDaysKey: 're-rest-days',
            editedDaysKey: 're-edited-days'
        },
        DEFAULTS: {
            bgColor: '#e8eaed',
            bgOpacity: 80,
            fontSize: 14,
            fontBold: false,
            headerBg: '#6b7280',   // 标题栏背景色（默认深灰渐变主色）
            headerTextColor: '#ffffff', // 标题栏文字颜色
            switchOnColor: '#3b82f6',  // 开关激活色（默认蓝，自动亮30%生成渐变）
            inputTint: 0,              // 输入框染色浓度（0-100%，默认0=不染色，100=与开关同色）
            glassMode: true,           // 磨砂模式（三栏白底+模糊）；关闭=全透明清晰透出壁纸
            compWhiteBg: true,         // 交互组件白底（输入框/下拉/表单卡片等）；关闭=透明保留边框
            compOpacity: 80            // 组件背景板透明度（表单卡片/信息卡/联系人/风控预览/工作流条）
        },
        CHART: {
            hitRadius: 15,
            maxModelDisplay: 10,
            yGridCount: 5
        }
    };

    const panelHTML = `
        <div id="re-system-panel" class="re-panel-hidden">
            <div class="re-panel-header">
                <div class="re-panel-header-left">
                    <span class="re-panel-title">系统管理面板</span>
                    <span class="re-panel-version">V8.4.0</span>
                    <span class="re-review-energy" id="re-review-energy" style="display:none;"><span class="re-review-energy-bar"><span class="re-review-energy-fill"></span><span class="re-review-energy-pct">0%</span></span><span class="re-review-energy-count">0/0</span></span>
                </div>
                <span class="re-header-data">【客户办单：数据丢失】 你 0岁 数据丢失【SJMM旗舰店】</span>
                <div class="re-panel-header-right">
                    <span class="re-panel-staff" id="re-staff-name"></span>
                </div>
            </div>
            <div class="re-panel-resize-handle"></div>
            <div class="re-drag-ghost">
                <span class="re-drag-ghost-text">移动中...</span>
                <button class="re-drag-cancel" id="re-drag-cancel-btn">取消移动</button>
            </div>
            <div class="re-panel-content">
                <div class="re-column re-column-left">
                    <div class="re-column-content">
                        <ul class="re-nav-list">
                            <li class="re-nav-item active" data-page="data" title="数据">
                                <svg class="re-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
                            </li>
                            <li class="re-nav-item" data-page="settings" title="设置">
                                <svg class="re-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                            </li>
                            <li class="re-nav-item" data-page="history" title="历史">
                                <svg class="re-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                            </li>
                            <li class="re-nav-item" data-page="analysis" title="分析">
                                <svg class="re-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
                            </li>
                            <li class="re-nav-item" data-page="review" title="审查中心">
                                <svg class="re-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-4"/></svg>
                            </li>
                        </ul>
                    </div>
                </div>
                <div class="re-column re-column-center">
                    <div class="re-column-content" id="re-main-content">
                        <div class="re-form-section" id="re-page-data">
                            <div class="re-form-group">
                                <div class="re-form-title">基础选项</div>
                                <div class="re-form-row">
                                    <div class="re-form-item-inline">
                                        <label class="re-form-label">流水宝</label>
                                        <div class="re-form-inline">
                                            <label class="re-switch">
                                                <input type="checkbox" id="re-liushui-bao">
                                                <span class="re-switch-slider"></span>
                                            </label>
                                        </div>
                                    </div>
                                    <div class="re-form-item-inline">
                                        <label class="re-form-label">旧机选项</label>
                                        <div class="re-form-inline">
                                            <label class="re-switch">
                                                <input type="checkbox" id="re-old-device" checked>
                                                <span class="re-switch-slider"></span>
                                            </label>
                                            <select class="re-select re-select-small re-old-device-select" id="re-old-device-type" style="display: none;">
                                                <option>用作备用</option>
                                                <option>给家里人</option>
                                                <option>太旧不置换</option>
                                                <option>太烂不想卖</option>
                                            </select>
                                            <span class="re-switch-content re-visible">
                                                <input type="text" class="re-input re-input-small" id="re-old-device-amount" placeholder="额度">
                                            </span>
                                        </div>
                                    </div>
                                    <div class="re-form-item-inline re-form-item-work">
                                        <label class="re-form-label">工作选项</label>
                                        <div class="re-form-inline re-form-work">
                                            <label class="re-switch">
                                                <input type="checkbox" id="re-work-option" checked>
                                                <span class="re-switch-slider"></span>
                                            </label>
                                            <span class="re-switch-content">
                                                <input type="text" class="re-input" id="re-work-content" placeholder="内容">
                                                <input type="text" class="re-input re-input-small" id="re-work-amount" placeholder="金额">
                                                <select class="re-select re-select-small" id="re-salary-type">
                                                    <option>日薪</option>
                                                    <option selected>月薪</option>
                                                    <option>时薪</option>
                                                    <option>周薪</option>
                                                </select>
                                                <div class="re-multi-select" id="re-work-proof">
                                                    <div class="re-multi-select-header">
                                                        <span class="re-multi-select-text">选择证明</span>
                                                        <svg class="re-multi-select-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                            <polyline points="6 9 12 15 18 9"></polyline>
                                                        </svg>
                                                    </div>
                                                </div>
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="re-form-group">
                                <div class="re-form-title">流水信息</div>
                                <div class="re-flow-grid re-flow-grid-5 re-flow-section">
                                    <div class="re-flow-item re-notch">
                                        <label class="re-form-label" for="re-wechat-flow">微信流水</label>
                                        <input type="text" class="re-input re-input-mini" id="re-wechat-flow" placeholder="请输入">
                                    </div>
                                    <div class="re-flow-item re-notch">
                                        <label class="re-form-label" for="re-alipay-flow">支宝流水</label>
                                        <input type="text" class="re-input re-input-mini" id="re-alipay-flow" placeholder="请输入">
                                    </div>
                                    <div class="re-flow-item re-notch">
                                        <label class="re-form-label" for="re-zhima-credit">芝麻信用</label>
                                        <input type="text" class="re-input re-input-mini" id="re-zhima-credit" placeholder="请输入">
                                    </div>
                                    <div class="re-flow-item re-notch">
                                        <label class="re-form-label" for="re-huabei-status">花呗情况</label>
                                        <input type="text" class="re-input re-input-mini" id="re-huabei-status" placeholder="请输入">
                                    </div>
                                    <div class="re-flow-item re-notch">
                                        <label class="re-form-label" for="re-alipay-assets">支宝资产</label>
                                        <input type="text" class="re-input re-input-mini" id="re-alipay-assets" placeholder="请输入">
                                    </div>
                                    <div class="re-flow-item re-notch">
                                        <label class="re-form-label" for="re-wechat-fenfu">微信分付</label>
                                        <input type="text" class="re-input re-input-mini" id="re-wechat-fenfu" placeholder="请输入">
                                    </div>
                                    <div class="re-flow-item re-notch">
                                        <label class="re-form-label" for="re-douyin-pay">抖音月付</label>
                                        <input type="text" class="re-input re-input-mini" id="re-douyin-pay" placeholder="请输入">
                                    </div>
                                    <div class="re-flow-item re-notch">
                                        <label class="re-form-label" for="re-meituan-pay">美团月付</label>
                                        <input type="text" class="re-input re-input-mini" id="re-meituan-pay" placeholder="请输入">
                                    </div>
                                    <div class="re-flow-item re-notch">
                                        <label class="re-form-label" for="re-wechat-credit-score">支付分</label>
                                        <input type="text" class="re-input re-input-mini" id="re-wechat-credit-score" placeholder="请输入">
                                    </div>
                                    <div class="re-flow-item re-notch">
                                        <label class="re-form-label" for="re-wechat-balance">微信余额</label>
                                        <input type="text" class="re-input re-input-mini" id="re-wechat-balance" placeholder="请输入">
                                    </div>
                                    <div class="re-flow-item re-notch re-notch-readonly re-notch-price">
                                        <label class="re-form-label" for="re-phone-cost">手机成本</label>
                                        <div class="re-price-wrapper">
                                            <input type="text" class="re-input re-input-mini re-phone-cost-input" id="re-phone-cost" value="--" readonly>
                                            <span class="re-price-diff-container" id="re-phone-cost-diff"></span>
                                        </div>
                                    </div>
                                    <div class="re-flow-item re-notch re-notch-readonly re-notch-price">
                                        <label class="re-form-label" for="re-guide-price">指导价格</label>
                                        <input type="text" class="re-input re-input-mini re-guide-price-input" id="re-guide-price" value="--" readonly>
                                    </div>
                                    <div class="re-flow-item re-flow-item-share re-notch">
                                        <label class="re-form-label" for="re-share-rent">共租情况</label>
                                        <input type="text" class="re-input" id="re-share-rent" placeholder="请输入">
                                    </div>
                                    <div class="re-flow-item re-flow-item-full re-notch">
                                        <label class="re-form-label" for="re-other-remark">其他备注</label>
                                        <input type="text" class="re-input re-other-remark-input" id="re-other-remark" placeholder="请输入">
                                    </div>
                                </div>
                            </div>
                            <div class="re-data-section re-data-section-3">
                                <div class="re-data-col">
                                    <div class="re-card-title">
                                        <span class="re-card-title-text">订单信息</span>
                                        <svg class="re-refresh-icon" id="re-order-refresh" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">订单序号</span>
                                        <span class="re-data-value" id="re-order-no">【无参数】</span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">共租维度</span>
                                        <span class="re-data-value" id="re-new-rent"></span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">当日申请</span>
                                        <span class="re-data-value" id="re-today-apply"></span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">近7日申请</span>
                                        <span class="re-data-value" id="re-7day-apply"></span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">近30日申请</span>
                                        <span class="re-data-value" id="re-30day-apply"></span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">综合风险</span>
                                        <span class="re-data-value" id="re-risk-level"></span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">新版V4风控</span>
                                        <span class="re-data-value" id="re-v4-risk"></span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">法律状态</span>
                                        <span class="re-data-value re-clickable" id="re-legal-status"></span>
                                    </div>
                                </div>
                                <div class="re-data-col">
                                    <div class="re-card-title">
                                        <span>商品信息</span>
                                        <span class="re-member-amount" id="re-member-amount" style="display: none;"></span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">机型型号</span>
                                        <span class="re-data-value" id="re-product-info">--</span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">最低首付</span>
                                        <span class="re-data-value" id="re-min-down-payment">--</span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">套餐信息</span>
                                        <span class="re-data-value" id="re-package-info">--</span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">办单次数</span>
                                        <span class="re-data-value" id="re-shop-order-count">-- 次</span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">店铺备注</span>
                                        <span class="re-data-value re-value-remark" id="re-shop-remark">暂无备注</span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">店铺类别</span>
                                        <span class="re-data-value" id="re-shop-category">出资商家</span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">店铺逾期</span>
                                        <span class="re-data-value re-value-success re-clickable" id="re-shop-overdue">--</span>
                                    </div>
                                    <div class="re-data-row">
                                        <span class="re-data-label">店铺离线</span>
                                        <span class="re-data-value re-value-success re-clickable" id="re-shop-offline">--</span>
                                    </div>
                                </div>
                                <div class="re-data-col">
                                    <div class="re-card-title" id="re-expand-business-title"><span class="re-expand-title-text">拓展业务</span><span class="re-expand-badges" id="re-expand-restrict-badge" style="display:none;"></span></div>
                                    <div class="re-data-form">
                                        <div class="re-data-form-row" id="re-audit-row">
                                            <div class="re-data-form-inline re-notch-inline">
                                                <div class="re-notch">
                                                    <label class="re-form-label" id="re-audit-price-label" for="re-audit-result">审核价格</label>
                                                    <input type="text" class="re-input re-price-input" id="re-audit-result" placeholder="请输入">
                                                    <button type="button" class="re-price-suggest-toggle" id="re-audit-suggest-toggle" aria-label="展开价格建议" aria-haspopup="listbox" aria-expanded="false" title="展开价格建议">
                                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"></path></svg>
                                                    </button>
                                                </div>
                                            </div>
                                            <div class="re-data-form-inline">
                                                <label class="re-form-label">审核结果</label>
                                                <select class="re-select" id="re-order-result">
                                                    <option>通过</option>
                                                    <option>无锁通过</option>
                                                    <option selected>考虑</option>
                                                    <option>取消</option>
                                                    <option>支付不了</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div class="re-data-form-row">
                                            <div class="re-data-form-inline re-expand-result-row">
                                                <div class="re-notch-cell">
                                                    <div class="re-notch">
                                                        <label class="re-form-label" id="re-expand-price-label" for="re-expand-result">拓展价格</label>
                                                        <input type="text" class="re-input re-price-input" id="re-expand-result" placeholder="请输入">
                                                        <button type="button" class="re-price-suggest-toggle" id="re-expand-suggest-toggle" aria-label="展开价格建议" aria-haspopup="listbox" aria-expanded="false" title="展开价格建议">
                                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"></path></svg>
                                                        </button>
                                                    </div>
                                                </div>
                                                <label class="re-form-label">拓展结果</label>
                                                <select class="re-select" id="re-expand-order-result">
                                                    <option>通过</option>
                                                    <option selected>考虑</option>
                                                    <option>取消</option>
                                                    <option>支付不了</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div class="re-data-form-row">
                                            <div class="re-data-form-inline">
                                                <label class="re-form-label">办理方式</label>
                                                <select class="re-select" id="re-handle-method">
                                                    <option>到店办理</option>
                                                    <option>共享屏幕</option>
                                                    <option>腾讯会议</option>
                                                </select>
                                            </div>
                                            <div class="re-data-form-inline" id="re-expand-switch-inline">
                                                <label class="re-form-label" id="re-expand-switch-label">拓展</label>
                                                <label class="re-switch">
                                                    <input type="checkbox" id="re-rent-expand">
                                                    <span class="re-switch-slider"></span>
                                                </label>
                                                <select class="re-select re-rent-expand-select" id="re-expand-type">
                                                </select>
                                            </div>
                                        </div>
                                        <div class="re-data-form-row">
                                            <div class="re-data-form-inline re-data-form-full re-notch-inline">
                                                <div class="re-notch">
                                                    <label class="re-form-label" for="re-special-remark">特殊备注</label>
                                                    <input type="text" class="re-input" id="re-special-remark" placeholder="请输入">
                                                </div>
                                            </div>
                                        </div>
                                        <div class="re-preview-box">
                                            <div class="re-preview-content" id="re-preview-content">
                                                <span id="re-preview-main"></span>
                                                <span class="re-preview-expand" id="re-preview-expand"></span>
                                                <span id="re-preview-remark"></span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="re-form-section" id="re-page-settings" style="display: none;">
                            <div class="re-settings-container">
                                <div class="re-settings-tabs">
                                    <button class="re-settings-tab active" data-tab="basic">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>
                                        <span>基础设置</span>
                                    </button>
                                    <button class="re-settings-tab" data-tab="appearance">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
                                        <span>外观设置</span>
                                    </button>
                                </div>
                                <div class="re-settings-content">
                                    <div class="re-settings-panel active" id="re-settings-basic">
                                        <div class="re-set2-grid">
                                            <div class="re-set2-card">
                                                <div class="re-set2-card-head"><span class="re-set2-dot" style="background:#3b82f6;"></span><span class="re-set2-card-name">订单自动化</span><span class="re-set2-card-count">3</span></div>
                                                <div class="re-set2-row" title="打开面板时自动获取订单信息">
                                                    <div class="re-setting-icon re-setting-icon-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></div>
                                                    <div class="re-set2-line"><span class="re-setting-name">自动获取订单</span><span class="re-set2-inline-desc">打开面板时自动获取订单信息</span></div>
                                                    <label class="re-switch re-switch-small">
                                                        <input type="checkbox" id="re-setting-auto-fetch">
                                                        <span class="re-switch-slider"></span>
                                                    </label>
                                                </div>
                                                <div class="re-set2-row" title="根据身份证号自动计算年龄">
                                                    <div class="re-setting-icon re-setting-icon-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>
                                                    <div class="re-set2-line"><span class="re-setting-name">自动年龄</span><span class="re-set2-inline-desc">根据身份证号自动计算年龄</span></div>
                                                    <label class="re-switch re-switch-small">
                                                        <input type="checkbox" id="re-setting-auto-age">
                                                        <span class="re-switch-slider"></span>
                                                    </label>
                                                </div>
                                                <div class="re-set2-row" title="打开面板时自动查询手机号使用时长">
                                                    <div class="re-setting-icon re-setting-icon-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg></div>
                                                    <div class="re-set2-line"><span class="re-setting-name">自动查询联系人</span><span class="re-set2-inline-desc">自动查询手机号使用时长</span></div>
                                                    <label class="re-switch re-switch-small">
                                                        <input type="checkbox" id="re-setting-auto-contact-query">
                                                        <span class="re-switch-slider"></span>
                                                    </label>
                                                </div>
                                            </div>
                                            <div class="re-set2-card">
                                                <div class="re-set2-card-head"><span class="re-set2-dot" style="background:#22c55e;"></span><span class="re-set2-card-name">提交与刷新</span><span class="re-set2-card-count">3</span></div>
                                                <div class="re-set2-row" title="点自动处理时，将芝麻信用提交到风控报告">
                                                    <div class="re-setting-icon re-setting-icon-green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
                                                    <div class="re-set2-line"><span class="re-setting-name">主动提交芝麻分</span><span class="re-set2-inline-desc">提交到风控报告</span></div>
                                                    <div class="re-appearance-control">
                                                        <button class="re-zhima-test-btn" id="re-zhima-test-btn" title="手动测试一次芝麻分提交链路">测试提交</button>
                                                        <label class="re-switch re-switch-small">
                                                            <input type="checkbox" id="re-setting-zhima-submit">
                                                            <span class="re-switch-slider"></span>
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="re-set2-row" title="自动处理完成后自动刷新页面">
                                                    <div class="re-setting-icon re-setting-icon-cyan"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg></div>
                                                    <div class="re-set2-line"><span class="re-setting-name">自动刷新</span><span class="re-set2-inline-desc">处理完成后自动刷新页面</span></div>
                                                    <label class="re-switch re-switch-small">
                                                        <input type="checkbox" id="re-setting-auto-refresh" checked>
                                                        <span class="re-switch-slider"></span>
                                                    </label>
                                                </div>
                                                <div class="re-set2-row" title="芝麻信用有数据时刷新页面需确认">
                                                    <div class="re-setting-icon re-setting-icon-orange"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
                                                    <div class="re-set2-line"><span class="re-setting-name">防手误刷新</span><span class="re-set2-inline-desc">有芝麻分时刷新需确认</span></div>
                                                    <label class="re-switch re-switch-small">
                                                        <input type="checkbox" id="re-setting-prevent-refresh">
                                                        <span class="re-switch-slider"></span>
                                                    </label>
                                                </div>
                                            </div>
                                            <div class="re-set2-card re-set2-card-full">
                                                <div class="re-set2-card-head"><span class="re-set2-dot" style="background:#f97316;"></span><span class="re-set2-card-name">系统</span><span class="re-set2-card-count">3</span></div>
                                                <div class="re-set2-half">
                                                    <div class="re-set2-slot" title="开启后流水宝开关跨订单保持，关闭则每单重置">
                                                        <div class="re-setting-icon re-setting-icon-cyan"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>
                                                        <div class="re-set2-line"><span class="re-setting-name">流水宝记忆</span><span class="re-set2-inline-desc">开关状态跨订单保持</span></div>
                                                        <label class="re-switch re-switch-small">
                                                            <input type="checkbox" id="re-setting-liushui-bao-memory">
                                                            <span class="re-switch-slider"></span>
                                                        </label>
                                                    </div>
                                                    <div class="re-set2-slot" title="禁用模糊和动画，提升Chrome流畅度">
                                                        <div class="re-setting-icon re-setting-icon-red"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></div>
                                                        <div class="re-set2-line"><span class="re-setting-name">低性能模式</span><span class="re-set2-inline-desc">禁用模糊动画提升流畅度</span></div>
                                                        <label class="re-switch re-switch-small">
                                                            <input type="checkbox" id="re-setting-low-perf">
                                                            <span class="re-switch-slider"></span>
                                                        </label>
                                                    </div>
                                                    <div class="re-set2-slot" title="审核/拓展价格含小数时自动向上取整；关闭则弹窗询问是否取整">
                                                        <div class="re-setting-icon re-setting-icon-indigo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg></div>
                                                        <div class="re-set2-line"><span class="re-setting-name">自动取整</span><span class="re-set2-inline-desc">价格小数自动向上取整</span></div>
                                                        <label class="re-switch re-switch-small">
                                                            <input type="checkbox" id="re-setting-auto-round">
                                                            <span class="re-switch-slider"></span>
                                                        </label>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="re-set2-staff" id="re-setting-staff-name-card">
                                            <div class="re-setting-icon re-setting-icon-indigo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
                                            <div class="re-set2-line"><span class="re-setting-name">修改姓名</span><span class="re-set2-inline-desc" id="re-setting-staff-desc">当前：未设置</span></div>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;color:#9ca3af;flex-shrink:0;"><polyline points="15 3 21 9 9 21H3v-6L15 3z"/></svg>
                                        </div>
                                    </div>
                                    <div class="re-settings-panel" id="re-settings-appearance">
                                        <div class="re-appearance-cols">
                                        <div class="re-appearance-main">
                                        <div class="re-set2-card">
                                            <div class="re-set2-card-head"><span class="re-set2-dot" style="background:#a855f7;"></span><span class="re-set2-card-name">配色</span><span class="re-set2-card-count">5</span></div>
                                            <div class="re-color-grid">
                                                <div class="re-color-cell" title="自定义面板背景颜色">
                                                    <div class="re-color-cell-ctl">
                                                        <input type="color" id="re-setting-bg-color" value="#e8eaed" class="re-color-picker">
                                                        <button class="re-reset-icon-btn" id="re-reset-bg-color" title="重置为默认"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg></button>
                                                    </div>
                                                    <span class="re-color-label">背板颜色</span>
                                                </div>
                                                <div class="re-color-cell" title="自定义顶部标题栏背景">
                                                    <div class="re-color-cell-ctl">
                                                        <input type="color" id="re-setting-header-bg" value="#6b7280" class="re-color-picker">
                                                        <button class="re-reset-icon-btn" id="re-reset-header-bg" title="重置为默认"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg></button>
                                                    </div>
                                                    <span class="re-color-label">标题栏背景色</span>
                                                </div>
                                                <div class="re-color-cell" title="标题、客户数据、客服名字色">
                                                    <div class="re-color-cell-ctl">
                                                        <input type="color" id="re-setting-header-text" value="#ffffff" class="re-color-picker">
                                                        <button class="re-reset-icon-btn" id="re-reset-header-text" title="重置为默认"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg></button>
                                                    </div>
                                                    <span class="re-color-label">标题栏文字颜色</span>
                                                </div>
                                                <div class="re-color-cell" title="所有开关打开时的颜色">
                                                    <div class="re-color-cell-ctl">
                                                        <input type="color" id="re-setting-switch-color" value="#3b82f6" class="re-color-picker">
                                                        <button class="re-reset-icon-btn" id="re-reset-switch-color" title="重置为默认"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg></button>
                                                    </div>
                                                    <span class="re-color-label">开关激活色</span>
                                                </div>
                                            </div>
                                            <div class="re-set2-slider-row" title="输入框/下拉背景跟随开关激活色的深浅">
                                                <span class="re-setting-name">输入框染色</span>
                                                <input type="range" id="re-setting-input-tint" min="0" max="100" value="100" class="re-range-slider">
                                                <span id="re-input-tint-value" class="re-opacity-text">100%</span>
                                            </div>
                                        </div>
                                        <div class="re-set2-card">
                                            <div class="re-set2-card-head"><span class="re-set2-dot" style="background:#f97316;"></span><span class="re-set2-card-name">背景与质感</span><span class="re-set2-card-count">5</span></div>
                                            <div class="re-set2-row" title="选图后可裁剪、缩放、拉伸">
                                                <div class="re-setting-icon re-setting-icon-orange"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>
                                                <div class="re-set2-line"><span class="re-setting-name">背景图片</span><span class="re-set2-inline-desc">选图后可裁剪、缩放、拉伸</span></div>
                                                <div class="re-appearance-control">
                                                    <span id="re-bg-image-name" class="re-filename-text"></span>
                                                    <label class="re-file-upload-btn" id="re-bg-image-upload-label">
                                                        选择图片
                                                        <input type="file" id="re-setting-bg-image" accept="image/jpeg,image/png,image/webp" style="display:none">
                                                    </label>
                                                    <button class="re-btn-sm re-btn-danger" id="re-clear-bg-image" style="display:none;">清除</button>
                                                </div>
                                            </div>
                                            <div class="re-set2-half">
                                                <div class="re-set2-slot">
                                                    <span class="re-setting-name">背景透明度</span>
                                                    <input type="range" id="re-setting-bg-opacity" min="0" max="100" value="80" class="re-range-slider">
                                                    <span id="re-opacity-value" class="re-opacity-text">80%</span>
                                                </div>
                                                <div class="re-set2-slot">
                                                    <span class="re-setting-name">组件透明度</span>
                                                    <input type="range" id="re-setting-comp-opacity" min="0" max="100" value="80" class="re-range-slider">
                                                    <span id="re-comp-opacity-value" class="re-opacity-text">80%</span>
                                                </div>
                                            </div>
                                            <div class="re-set2-half">
                                                <div class="re-set2-slot">
                                                    <div class="re-set2-line"><span class="re-setting-name">磨砂模式</span></div>
                                                    <label class="re-switch re-switch-small">
                                                        <input type="checkbox" id="re-setting-glass-mode" checked>
                                                        <span class="re-switch-slider"></span>
                                                    </label>
                                                </div>
                                                <div class="re-set2-slot">
                                                    <div class="re-set2-line"><span class="re-setting-name">交互组件白底</span></div>
                                                    <label class="re-switch re-switch-small">
                                                        <input type="checkbox" id="re-setting-comp-white-bg" checked>
                                                        <span class="re-switch-slider"></span>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="re-set2-card">
                                            <div class="re-set2-card-head"><span class="re-set2-dot" style="background:#ec4899;"></span><span class="re-set2-card-name">字体</span><span class="re-set2-card-count">2</span></div>
                                            <div class="re-set2-row">
                                                <div class="re-setting-icon re-setting-icon-purple"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg></div>
                                                <div class="re-set2-line"><span class="re-setting-name">字体大小</span><span class="re-set2-inline-desc">面板文字大小 · 右侧开关为加粗</span></div>
                                                <div class="re-appearance-control" style="flex:1;max-width:200px;">
                                                    <input type="range" id="re-setting-font-size" min="12" max="18" step="1" value="14" class="re-range-slider" style="flex:1;min-width:0;">
                                                    <span id="re-font-size-value" class="re-opacity-text">14px</span>
                                                    <label class="re-switch re-switch-small" title="字体加粗">
                                                        <input type="checkbox" id="re-setting-font-bold">
                                                        <span class="re-switch-slider"></span>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                        </div>
                                        <div class="re-appearance-side">
                                            <div class="re-appearance-preview">
                                                <span class="re-appearance-preview-title">预览效果</span>
                                                <div class="re-preview-card" id="re-bg-preview-card">
                                                    <div class="re-preview-inner" id="re-bg-preview-inner"></div>
                                                </div>
                                            </div>
                                        </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="re-form-section" id="re-page-history" style="display: none;">
                            <div class="re-history-search">
                                <svg class="re-history-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                                <input type="text" class="re-history-search-input" id="re-history-search" placeholder="搜索客户姓名...">
                            </div>
                            <div class="re-history-container" id="re-history-container">
                                <div class="re-history-empty" id="re-history-empty">
                                    <svg class="re-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                                    <div class="re-empty-text">暂无历史记录</div>
                                </div>
                            </div>
                        </div>
                        <div class="re-form-section" id="re-page-review" style="display: none;">
                            <div class="re-review-container" id="re-review-container">
                                <div class="re-review-empty">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-4"/></svg>
                                    <div class="re-review-empty-text">审查中心暂无待审查数据</div>
                                    <div class="re-review-empty-tip">请到【历史订单】点击日期卡片上的【审查此列】按钮<br>将该日客户移入审查中心进行批量审查</div>
                                </div>
                            </div>
                        </div>
                        <div class="re-form-section" id="re-page-analysis" style="display: none;">
                            <div class="re-analysis-container">
                                <div class="re-analysis-topbar">
                                    <span class="re-analysis-pagetitle">数据分析</span>
                                    <div class="re-range-tabs" id="re-analysis-range">
                                        <button type="button" class="re-rtab" data-range="7d">近7天</button>
                                        <button type="button" class="re-rtab" data-range="14d">近14天</button>
                                        <button type="button" class="re-rtab on" data-range="month">本月</button>
                                        <button type="button" class="re-rtab" data-range="lastmonth">上月</button>
                                    </div>
                                </div>
                                <div class="re-analysis-overview">
                                    <div class="re-ov-card">
                                        <div class="re-ov-value" id="re-stat-total">0</div>
                                        <div class="re-ov-label" id="re-analysis-month-label">本月总量</div>
                                        <div class="re-ov-delta" id="re-ov-total-delta" style="display:none;"></div>
                                    </div>
                                    <div class="re-ov-card">
                                        <div class="re-ov-value" id="re-stat-daily-avg">0</div>
                                        <div class="re-ov-label" id="re-avg-label">工作日日均</div>
                                        <div class="re-ov-delta" id="re-ov-avg-delta" style="display:none;"></div>
                                    </div>
                                    <div class="re-ov-card re-stat-rate">
                                        <div class="re-ov-value re-ov-rate" id="re-stat-pass-rate">--</div>
                                        <div class="re-ov-label" id="re-rate-label">本月通过率</div>
                                        <div class="re-ov-delta" id="re-rate-delta" style="display:none;"></div>
                                    </div>
                                    <div class="re-ov-card re-stat-high">
                                        <div class="re-ov-value" id="re-stat-max-orders">0</div>
                                        <div class="re-ov-label" id="re-stat-max-date">最高</div>
                                    </div>
                                    <div class="re-ov-card re-stat-low">
                                        <div class="re-ov-value" id="re-stat-min-orders">0</div>
                                        <div class="re-ov-label" id="re-stat-min-date">最低</div>
                                    </div>
                                </div>
                                <div class="re-analysis-section">
                                    <div class="re-analysis-header">
                                        <span class="re-analysis-title">每日通过率波动</span>
                                        <div class="re-rate-legend">
                                            <span class="re-rate-lg"><i class="re-rate-dot g"></i>已审查日</span>
                                            <span class="re-rate-lg"><i class="re-rate-dot r"></i>0% 全未通过</span>
                                            <span class="re-rate-lg"><i class="re-rate-dot h"></i>断点=当日未审查</span>
                                        </div>
                                    </div>
                                    <div class="re-chart-card">
                                        <canvas id="re-rate-chart"></canvas>
                                        <div id="re-rate-tooltip" class="re-chart-tooltip" style="display: none;"></div>
                                    </div>
                                </div>
                                <div class="re-analysis-divider"></div>
                                <div class="re-analysis-two">
                                    <div class="re-analysis-section">
                                        <div class="re-analysis-header">
                                            <span class="re-analysis-title">订单趋势分析</span>
                                        </div>
                                        <div class="re-chart-card">
                                            <canvas id="re-order-chart"></canvas>
                                            <div id="re-chart-tooltip" class="re-chart-tooltip" style="display: none;"></div>
                                        </div>
                                    </div>
                                    <div class="re-analysis-section">
                                        <div class="re-analysis-header">
                                            <span class="re-analysis-title">机型审核量分析</span>
                                            <div class="re-range-tabs" id="re-model-range">
                                                <button type="button" class="re-rtab on" data-top="5">Top 5</button>
                                                <button type="button" class="re-rtab" data-top="10">Top 10</button>
                                            </div>
                                        </div>
                                        <div id="re-model-chart-wrap" class="re-model-chart-wrap"></div>
                                        <div class="re-model-legend" id="re-model-legend"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="re-column re-column-right" id="re-right-column">
                    <div class="re-column-content">
                        <div class="re-info-card">
                            <div class="re-info-title">监管机信息</div>
                            <div class="re-info-list">
                                <div class="re-info-item">
                                    <span class="re-info-label">机型</span>
                                    <span class="re-info-value" id="re-device-model">--</span>
                                </div>
                                <div class="re-info-item">
                                    <span class="re-info-label">价格</span>
                                    <span class="re-info-value" id="re-device-price">--</span>
                                </div>
                            </div>
                        </div>
                        <div class="re-action-buttons">
                            <div class="re-split" id="re-action-split">
                                <button class="re-action-btn re-split-main" id="re-btn-auto-process">
                                    <svg class="re-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 4 12 14.01 9 11.01"/><circle cx="12" cy="12" r="10"/></svg>
                                    自动处理
                                </button>
                                <button class="re-action-btn re-split-toggle" id="re-split-toggle" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="re-split-menu" aria-label="更多操作">
                                    <svg class="re-btn-icon re-split-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                                </button>
                                <div class="re-split-menu" id="re-split-menu" role="menu" aria-label="更多操作" hidden>
                                    <button class="re-split-item" id="re-btn-staff-assign" type="button" role="menuitem">
                                        <svg class="re-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                        客服分配
                                    </button>
                                    <button class="re-split-item" id="re-btn-staff-remark" type="button" role="menuitem">
                                        <svg class="re-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                                        客服备注
                                    </button>
                                    <button class="re-split-item" id="re-btn-risk-remark" type="button" role="menuitem">
                                        <svg class="re-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                                        风控备注
                                    </button>
                                </div>
                            </div>
                            <button class="re-action-btn" id="re-btn-view-report">
                                <svg class="re-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                                查看报告
                            </button>
                            <button class="re-action-btn" id="re-btn-no-lock">
                                <svg class="re-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
                                无锁模式
                            </button>
                        </div>
                        <div class="re-contact-info" id="re-contact-section">
                            <div class="re-contact-row">
                                <span class="re-contact-item">
                                    <span class="re-contact-label">姓名：</span>
                                    <span class="re-contact-value" id="re-contact-name">【无参数】</span>
                                </span>
                                <span class="re-contact-item">
                                    <span class="re-contact-label">关系：</span>
                                    <span class="re-contact-value" id="re-contact-relation">本人</span>
                                </span>
                            </div>
                            <div class="re-contact-row re-contact-row-phone">
                                <span class="re-contact-label">手机号：</span>
                                <span class="re-contact-value" id="re-contact-phone">【无参数】</span>
                                <span class="re-phone-duration" id="re-phone-duration" data-state="idle">【待查询】</span>
                            </div>
                            <div class="re-contact-actions">
                                <button class="re-contact-btn" id="re-contact-query">查询</button>
                                <button class="re-contact-btn" id="re-contact-edit">编辑</button>
                            </div>
                        </div>
                        <div class="re-risk-preview re-section-collapsed" id="re-risk-section">
                            <div class="re-risk-preview-header">
                                <span class="re-risk-preview-title">风控预览</span>
                                <div class="re-risk-preview-actions">
                                    <button class="re-section-toggle" id="re-risk-toggle" type="button" aria-expanded="false" aria-controls="re-risk-preview-text" aria-label="展开风控预览">
                                        <svg class="re-section-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                                    </button>
                                    <svg class="re-risk-copy-icon" id="re-risk-copy-btn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                                </div>
                            </div>
                            <div class="re-risk-preview-content" id="re-risk-preview-text">暂无数据</div>
                        </div>
                        <!-- 工作流预览：默认折叠，展开后展示自动处理将执行的节点链 -->
                        <div class="re-workflow-bar re-workflow-hidden re-section-collapsed" id="re-workflow-bar">
                            <div class="re-workflow-title">
                                <span class="re-workflow-title-text">工作流<span class="re-workflow-hint" id="re-workflow-hint"> · 点自动处理时执行</span></span>
                                <button class="re-section-toggle" id="re-workflow-toggle" type="button" aria-expanded="false" aria-controls="re-workflow-nodes" aria-label="展开工作流">
                                    <svg class="re-section-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                                </button>
                            </div>
                            <div class="re-workflow-nodes" id="re-workflow-nodes"></div>
                        </div>
                        <!-- 审单客服：工作流下方常驻，点击整行复制 -->
                        <div class="re-audit-staff-copy" id="re-audit-staff-copy" role="button" tabindex="0" aria-label="点击复制审单客服" title="点击复制审单客服">
                            <span class="re-audit-staff-label">审单客服</span>
                            <span class="re-audit-staff-bracket">【<span id="re-audit-staff-name">--</span>】</span>
                        </div>
                        <!-- 降低幅度：从风控预览拆出的独立模块（V8.1.13） -->
                        <div class="re-reduction-card" id="re-reduction-card">
                            <span class="re-risk-reduction" id="re-risk-reduction">【降低幅度：--】</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="re-modal-overlay" id="re-confirm-modal">
            <div class="re-modal re-modal-confirm">
                <div class="re-modal-header">
                    <span class="re-modal-title">提示</span>
                </div>
                <div class="re-modal-content" id="re-confirm-content">身份证信息已隐藏，是否需要获取年龄？</div>
                <div class="re-modal-footer">
                    <button class="re-btn re-btn-default" id="re-confirm-cancel">取消</button>
                    <button class="re-btn re-btn-primary" id="re-confirm-ok">确定</button>
                </div>
            </div>
        </div>
        <!-- 背景图裁剪弹窗：按面板宽高比取景，滚轮/按钮缩放 + 拖动平移 -->
        <div class="re-modal-overlay" id="re-bg-crop-modal">
            <div class="re-modal re-modal-bg-crop">
                <div class="re-modal-header">
                    <span class="re-modal-title">裁剪背景图片</span>
                    <button class="re-modal-close" id="re-bg-crop-close">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                </div>
                <div class="re-modal-content">
                    <div class="re-bg-crop-viewport" id="re-bg-crop-viewport">
                        <img id="re-bg-crop-img" draggable="false" alt="">
                        <div class="re-bg-crop-grid"></div>
                    </div>
                    <div class="re-bg-crop-toolbar">
                        <button class="re-btn re-btn-default" id="re-bg-crop-zoom-out" title="缩小">−</button>
                        <span class="re-bg-crop-scale" id="re-bg-crop-scale-text">100%</span>
                        <button class="re-btn re-btn-default" id="re-bg-crop-zoom-in" title="放大">＋</button>
                        <button class="re-btn re-btn-default" id="re-bg-crop-reset">适配</button>
                        <button class="re-btn re-btn-default" id="re-bg-crop-cover" title="恰好铺满取景框，不留空白">满铺</button>
                        <button class="re-btn re-btn-default" id="re-bg-crop-stretch" title="拉伸图片填满取景框（宽高比不同会变形）">拉伸</button>
                        <span class="re-bg-crop-hint">滚轮缩放 · 拖动调整位置</span>
                        <span style="flex:1"></span>
                        <button class="re-btn re-btn-default" id="re-bg-crop-cancel">取消</button>
                        <button class="re-btn re-btn-primary" id="re-bg-crop-ok">确认裁剪</button>
                    </div>
                </div>
            </div>
        </div>
        <div class="re-modal-overlay" id="re-model-orders-modal">
            <div class="re-modal re-modal-model-orders">
                <div class="re-modal-header">
                    <span class="re-modal-title" id="re-model-orders-title">机型订单列表</span>
                    <button class="re-modal-close">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                </div>
                <div class="re-modal-content">
                    <div class="re-model-orders-list" id="re-model-orders-list"></div>
                </div>
            </div>
        </div>
        <div class="re-modal-overlay" id="re-order-detail-modal">
            <div class="re-modal re-modal-order-detail">
                <div class="re-modal-header">
                    <span class="re-modal-title" id="re-order-detail-title">订单详情</span>
                    <button class="re-modal-close">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                </div>
                <div class="re-modal-content">
                    <div class="re-order-detail-content" id="re-order-detail-content"></div>
                </div>
            </div>
        </div>

        <div class="re-modal-overlay" id="re-repeat-orders-modal">
            <div class="re-modal re-modal-model-orders">
                <div class="re-modal-header">
                    <span class="re-modal-title" id="re-repeat-orders-title">历史订单列表</span>
                    <button class="re-modal-close" id="re-repeat-orders-close">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                </div>
                <div class="re-modal-content re-repeat-modal-content">
                    <div class="re-model-orders-list" id="re-repeat-orders-list"></div>
                    <div class="re-bill-panel" id="re-bill-panel">
                        <div class="re-bill-panel-title">账单详情</div>
                        <div class="re-bill-panel-body" id="re-bill-panel-body">
                            <div class="re-bill-panel-empty">点击订单卡片右侧「账单」按钮<br>在此查看扣款信息</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    const styles = `
        #re-system-panel {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 65%;
            height: 70%;
            min-width: 800px;
            min-height: 500px;
            max-width: 95vw;
            max-height: 95vh;
            background: linear-gradient(135deg, #e8eaed 0%, #d1d5db 50%, #e5e7eb 100%);
            border-radius: 16px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1);
            z-index: 2147483647;
            display: flex;
            flex-direction: column;
            overflow: visible;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            will-change: transform;
        }

        #re-system-panel.re-dragging {
            transition: none !important;
        }

        #re-system-panel.re-dragging .re-panel-content,
        #re-system-panel.re-dragging .re-panel-header {
            display: none !important;
        }

        #re-system-panel.re-dragging::before,
        #re-system-panel.re-dragging::after {
            display: none;
        }

        .re-drag-ghost {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(59, 130, 246, 0.08);
            border: 2px dashed rgba(59, 130, 246, 0.4);
            border-radius: 16px;
            pointer-events: none;
            display: none;
            z-index: 100;
        }

        #re-system-panel.re-dragging .re-drag-ghost {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 16px;
        }

        .re-drag-ghost-text {
            font-size: 14px;
            color: #3b82f6;
            font-weight: 500;
        }

        .re-drag-cancel {
            padding: 8px 20px;
            background: #fff;
            border: 1px solid rgba(59, 130, 246, 0.3);
            border-radius: 6px;
            color: #3b82f6;
            font-size: 13px;
            font-weight: 500;
            cursor: pointer;
            pointer-events: auto;
        }

        .re-drag-cancel:hover {
            background: #3b82f6;
            color: #fff;
            border-color: #3b82f6;
        }

        #re-system-panel::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background:
                linear-gradient(90deg, transparent 0%, rgba(59, 130, 246, 0.05) 50%, transparent 100%),
                linear-gradient(0deg, transparent 0%, rgba(59, 130, 246, 0.03) 50%, transparent 100%);
            background-size: 200% 200%;
            pointer-events: none;
            z-index: 0;
        }

        #re-system-panel::after {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background:
                radial-gradient(ellipse at 20% 30%, rgba(59, 130, 246, 0.08) 0%, transparent 50%),
                radial-gradient(ellipse at 80% 70%, rgba(96, 165, 250, 0.06) 0%, transparent 50%),
                radial-gradient(ellipse at 50% 50%, rgba(147, 197, 253, 0.04) 0%, transparent 60%);
            pointer-events: none;
            z-index: 0;
        }

        #re-system-panel * {
            box-sizing: border-box;
        }

        .re-panel-hidden {
            display: none !important;
        }

        .re-panel-header {
            position: relative;
            z-index: 10;
            flex-shrink: 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 16px;
            /* 标题栏背景/文字颜色：外观设置可覆盖（变量在 #re-system-panel 上定义） */
            background: linear-gradient(135deg, var(--re-header-bg-1, rgba(107, 114, 128, 0.95)) 0%, var(--re-header-bg-2, rgba(75, 85, 99, 0.95)) 100%);
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 16px 16px 0 0;
            cursor: move;
            user-select: none;
        }

        .re-panel-header-left {
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .re-panel-title {
            font-size: 14px;
            font-weight: 500;
            color: var(--re-header-text, #ffffff);
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
        }

        .re-panel-version {
            font-size: 11px;
            font-weight: 600;
            padding: 3px 10px;
            border-radius: 999px;
            background: rgba(24, 24, 27, 0.82);
            border: 1px solid rgba(255, 255, 255, 0.14);
            color: #d4d4d8;
            letter-spacing: 0.3px;
            white-space: nowrap;
        }

        .re-panel-header-right {
            display: flex;
            align-items: center;
            margin-left: auto; /* 右组整体贴右 */
        }

        .re-panel-staff {
            font-size: 12px;
            color: var(--re-header-text, rgba(255, 255, 255, 0.85));
            padding-right: 16px;
        }

        .re-panel-resize-handle {
            position: absolute;
            right: 0;
            bottom: 0;
            width: 20px;
            height: 20px;
            cursor: nwse-resize;
            z-index: 20;
        }

        .re-panel-resize-handle::before {
            content: '';
            position: absolute;
            right: 4px;
            bottom: 4px;
            width: 12px;
            height: 12px;
            border-right: 2px solid rgba(107, 114, 128, 0.5);
            border-bottom: 2px solid rgba(107, 114, 128, 0.5);
        }

        .re-panel-content {
            position: relative;
            z-index: 5;
            display: flex;
            flex: 1;
            min-width: 0;
            min-height: 0;
            overflow: hidden;
            border-radius: 0 0 16px 16px;
        }

        .re-column {
            display: flex;
            flex-direction: column;
            min-height: 0;
            background: rgba(255, 255, 255, 0.5);
            backdrop-filter: blur(10px);
            /* 提升独立合成层：backdrop-filter 的模糊采样结果可被浏览器缓存，
               面板内滚动/输入不再触发三栏大面积重模糊（拖拽/滚动卡顿主因） */
            transform: translateZ(0);
        }

        .re-column-left {
            width: 52px;
            min-width: 52px;
            border-right: 1px solid rgba(107, 114, 128, 0.2);
            overflow: hidden;
        }

        .re-column-center {
            flex: 1;
            min-width: 300px;
            min-height: 0;
        }

        /* 客户数据：并入深色顶栏，居中自适应省略 */
        .re-header-data {
            flex: 1;
            min-width: 0;
            text-align: center;
            font-size: 13px;
            font-weight: 600;
            color: var(--re-header-text, rgba(255, 255, 255, 0.92));
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            margin: 0 12px;
        }

        /* 复购客户：金色高亮 + 闪烁提示 */
        .re-header-data.highlight-gold {
            color: #fbbf24;
            animation: re-header-gold-flash 0.7s ease-in-out 3;
        }

        @keyframes re-header-gold-flash {
            0%, 100% { opacity: 1; text-shadow: none; }
            50% { opacity: 0.55; text-shadow: 0 0 10px rgba(251, 191, 36, 0.8); }
        }

        .re-new-chain-link {
            display: inline-block;
            background: rgba(24, 24, 27, 0.82);
            border: 1px solid rgba(255, 255, 255, 0.14);
            color: #d4d4d8;
            font-size: 13px;
            padding: 2px 9px;
            border-radius: 999px;
            margin-right: 6px;
            font-weight: 600;
            vertical-align: middle;
            white-space: nowrap;
        }

        .re-repeat-customer,
        .re-overage-customer {
            display: inline-block;
            color: #fff;
            font-size: 13px;
            padding: 2px 8px;
            border-radius: 4px;
            margin-right: 6px;
            font-weight: 600;
            vertical-align: middle;
        }

        .re-repeat-customer {
            background: #3b82f6;
        }

        .re-overage-customer {
            background: #dc2626;
        }

        #re-expand-business-title {
            justify-content: flex-start;
            gap: 8px;
        }

        .re-expand-badges {
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }

        .re-expand-badges .re-overage-customer,
        .re-expand-badges .re-repeat-customer {
            margin-right: 0;
            margin-left: 0;
        }

        .re-huawei-badge,
        .re-appstore-badge {
            display: inline-block;
            padding: 1px 8px;
            border: 1px solid #fecaca;
            border-radius: 4px;
            background: #fef2f2;
            color: #b91c1c;
            font-size: 13px;
            font-weight: 600;
            white-space: nowrap;
        }

        .re-appstore-badge {
            cursor: help;
        }

        #re-rent-expand:disabled + .re-switch-slider {
            opacity: 0.45;
            cursor: not-allowed;
        }

        /* 无锁模式胶囊：达标绿 / 未达标灰 */
        .re-nolock-badge {
            display: inline-block;
            font-size: 13px;
            padding: 1px 8px;
            border-radius: 4px;
            margin-left: 6px;
            font-weight: 600;
            vertical-align: middle;
            cursor: default;
            user-select: none;
            white-space: nowrap;
        }

        .re-expand-badges .re-nolock-badge {
            margin-right: 0;
            margin-left: 0;
        }

        .re-nolock-badge.re-nolock-badge-ok {
            background: #ecfdf5;
            color: #059669;
            border: 1px solid #a7f3d0;
        }

        .re-nolock-badge.re-nolock-badge-no {
            background: #f3f4f6;
            color: #6b7280;
            border: 1px solid #e5e7eb;
        }

        .re-expand-badges .re-repeat-customer {
            cursor: pointer;
            transition: opacity 0.15s ease, transform 0.15s ease;
        }

        .re-expand-badges .re-repeat-customer:hover {
            opacity: 0.85;
            transform: translateY(-1px);
        }

        .re-column-right {
            width: 240px;
            min-width: 200px;
            border-left: 1px solid rgba(107, 114, 128, 0.2);
        }

        .re-column-content {
            flex: 1;
            min-width: 0;
            min-height: 0;
            padding: 12px;
            overflow: auto;
            overscroll-behavior: contain;
        }

        .re-column-left .re-column-content {
            padding: 12px 4px;
        }

        .re-column-content::-webkit-scrollbar {
            width: 6px;
        }

        .re-column-content::-webkit-scrollbar-track {
            background: rgba(107, 114, 128, 0.1);
            border-radius: 3px;
        }

        .re-column-content::-webkit-scrollbar-thumb {
            background: rgba(107, 114, 128, 0.3);
            border-radius: 3px;
        }

        .re-column-content::-webkit-scrollbar-thumb:hover {
            background: rgba(107, 114, 128, 0.5);
        }

        .re-nav-list {
            list-style: none;
            padding: 0;
            margin: 0;
        }

        .re-nav-item {
            padding: 12px 0;
            margin-bottom: 4px;
            border-radius: 8px;
            color: #4b5563;
            cursor: pointer;
            font-size: 14px;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .re-icon {
            width: 18px;
            height: 18px;
            flex-shrink: 0;
            stroke-linecap: round;
            stroke-linejoin: round;
        }

        .re-nav-item:hover {
            background: var(--re-accent-10, rgba(59, 130, 246, 0.1));
            color: var(--re-accent-dark, #2563eb);
        }

        .re-nav-item.active {
            background: linear-gradient(135deg, var(--re-accent-20, rgba(59, 130, 246, 0.2)) 0%, var(--re-accent-15, rgba(96, 165, 250, 0.15)) 100%);
            color: var(--re-accent-dark, #1d4ed8);
            font-weight: 500;
        }

        .re-empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 60px 20px;
            text-align: center;
        }

        .re-empty-icon {
            width: 48px;
            height: 48px;
            color: #9ca3af;
            margin-bottom: 16px;
        }

        .re-empty-text {
            font-size: 14px;
            color: #6b7280;
        }

        .re-history-search {
            position: relative;
            margin-bottom: 12px;
        }

        .re-history-search-icon {
            position: absolute;
            left: 12px;
            top: 50%;
            transform: translateY(-50%);
            width: 16px;
            height: 16px;
            stroke: #9ca3af;
            pointer-events: none;
        }

        .re-history-search-input {
            width: 100%;
            padding: 10px 12px 10px 38px;
            border: 1px solid rgba(107, 114, 128, 0.2);
            border-radius: 8px;
            font-size: 13px;
            background: var(--re-input-bg, rgba(255, 255, 255, 0.6));
            color: #374151;
            outline: none;
        }

        .re-history-search-input:focus {
            border-color: var(--re-switch-on-1, #3b82f6);
        }

        .re-history-search-input::placeholder {
            color: #9ca3af;
        }

        .re-history-container {
            display: flex;
            flex-direction: column;
            gap: 16px;
            padding: 4px;
        }

        .re-history-month-section {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        .re-history-month-header {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px 16px;
            background: rgba(255, 255, 255, 0.95);
            border-radius: 8px;
            border: 1px solid rgba(107, 114, 128, 0.15);
            cursor: pointer;
        }

        .re-history-month-header:hover {
            background: rgba(255, 255, 255, 1);
            border-color: rgba(107, 114, 128, 0.25);
        }

        .re-history-month-toggle {
            width: 28px;
            height: 28px;
            border: none;
            background: transparent;
            color: #6b7280;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .re-history-month-toggle:hover {
            color: #374151;
        }

        .re-history-month-toggle-icon {
            width: 16px;
            height: 16px;
        }

        .re-history-month-title {
            font-size: 15px;
            font-weight: 600;
            color: #374151;
        }

        .re-history-month-count {
            font-size: 12px;
            font-weight: 400;
            color: #6b7280;
            background: rgba(107, 114, 128, 0.1);
            padding: 3px 8px;
            border-radius: 6px;
        }

        /* 月通过率胶囊（审查结果绿标占比，与「已通过」审查胶囊同绿色系） */
        .re-history-month-rate {
            font-size: 12px;
            font-weight: 600;
            color: #16a34a;
            background: #dcfce7;
            padding: 3px 8px;
            border-radius: 6px;
            white-space: nowrap;
            flex-shrink: 0;
        }

        .re-history-month-export,
        .re-history-month-delete {
            width: 28px;
            height: 28px;
            border: none;
            background: transparent;
            color: #9ca3af;
            border-radius: 6px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .re-history-month-export {
            margin-left: auto;
        }

        .re-history-month-export:hover {
            background: rgba(59, 130, 246, 0.1);
            color: #3b82f6;
        }

        .re-history-month-export svg,
        .re-history-month-delete svg {
            width: 16px;
            height: 16px;
        }

        .re-history-month-delete:hover {
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
        }

        .re-history-month-content {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        .re-history-month-content.re-hidden {
            display: none;
        }

        .re-history-empty {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 60px 20px;
        }

        .re-history-no-result {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 40px 20px;
        }

        .re-history-no-result .re-empty-text {
            color: #9ca3af;
        }

        .re-history-day-row {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
            gap: 12px;
        }

        .re-history-day-card {
            background: rgba(255, 255, 255, 0.9);
            border-radius: 12px;
            border: 1px solid rgba(107, 114, 128, 0.15);
            overflow: hidden;
            min-width: 0;
        }

        .re-history-day-header {
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(96, 165, 250, 0.05) 100%);
            padding: 10px 14px;
            font-size: 13px;
            font-weight: 600;
            color: #374151;
            border-bottom: 1px solid rgba(107, 114, 128, 0.1);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
        }

        .re-history-day-title {
            flex-shrink: 0;
        }

        .re-history-day-count {
            font-size: 11px;
            font-weight: 400;
            color: #6b7280;
            background: rgba(107, 114, 128, 0.1);
            padding: 2px 6px;
            border-radius: 4px;
        }

        /* 当日通过率胶囊（审查结果绿标占比，与「已通过」审查胶囊同绿色系） */
        .re-history-day-rate {
            font-size: 11px;
            font-weight: 600;
            color: #16a34a;
            background: #dcfce7;
            padding: 2px 6px;
            border-radius: 4px;
            white-space: nowrap;
            flex-shrink: 0;
        }

        .re-history-day-actions {
            display: flex;
            gap: 4px;
            margin-left: auto;
        }

        .re-history-day-delete {
            width: 24px;
            height: 24px;
            border: none;
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
            border-radius: 4px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .re-history-day-delete:hover {
            background: rgba(239, 68, 68, 0.2);
        }

        .re-history-day-delete svg {
            width: 14px;
            height: 14px;
        }

        .re-history-day-export {
            width: 24px;
            height: 24px;
            border: none;
            background: rgba(59, 130, 246, 0.1);
            color: #3b82f6;
            border-radius: 4px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .re-history-day-export:hover {
            background: rgba(59, 130, 246, 0.2);
        }

        .re-history-day-export svg {
            width: 14px;
            height: 14px;
        }

        .re-history-day-more,
        .re-history-day-collapse {
            width: 100%;
            margin-top: 2px;
            padding: 5px 0;
            border: 1px dashed rgba(107, 114, 128, 0.35);
            background: transparent;
            color: #6b7280;
            border-radius: 6px;
            cursor: pointer;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 600;
            font-family: inherit;
            transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
        }

        .re-history-day-more {
            display: flex;
        }

        .re-history-day-collapse {
            display: none;
        }

        .re-history-day-more:hover,
        .re-history-day-collapse:hover {
            background: rgba(59, 130, 246, 0.08);
            border-color: rgba(59, 130, 246, 0.4);
            color: #3b82f6;
        }

        .re-history-day-content {
            padding: 8px;
            display: flex;
            flex-direction: column;
            gap: 4px;
        }

        .re-history-day-content.collapsed .re-history-item-hidden {
            display: none;
        }

        .re-history-day-content.collapsed .re-history-item:not(.re-history-item-hidden) {
            display: flex;
        }

        .re-history-day-content.expanded .re-history-item {
            display: flex;
        }

        .re-history-item {
            display: flex;
            align-items: center;
            gap: 7px;
            background: rgba(249, 250, 251, 0.8);
            border-radius: 8px;
            padding: 5px 26px 5px 7px;
            cursor: default;
            border: 1px solid transparent;
            position: relative;
            transition: background 0.12s ease, border-color 0.12s ease;
        }

        .re-history-item:hover {
            background: rgba(59, 130, 246, 0.08);
            border-color: rgba(59, 130, 246, 0.2);
        }

        .re-history-item-hidden {
            display: none;
        }

        .re-history-item-name {
            font-size: 12px;
            font-weight: 600;
            color: #1f2937;
            flex-shrink: 0;
            max-width: 72px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .re-history-item-time {
            font-size: 11px;
            color: #6b7280;
            font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
            flex-shrink: 0;
        }

        .re-history-item-model {
            font-size: 11px;
            color: #3b82f6;
            background: rgba(59, 130, 246, 0.1);
            padding: 1px 7px;
            border-radius: 4px;
            max-width: 118px;
            min-width: 0;
            flex-shrink: 1;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .re-history-item-shop {
            font-size: 11px;
            color: #6b7280;
            background: rgba(107, 114, 128, 0.1);
            padding: 1px 7px;
            border-radius: 4px;
            max-width: 104px;
            min-width: 0;
            flex-shrink: 1;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        /* 历史记录标签胶囊（下单时的胶囊快照） */
        .re-history-item-tags {
            display: inline-flex;
            align-items: center;
            gap: 3px;
            margin-left: auto;
            min-width: 0;
            overflow: hidden;
            flex-shrink: 1;
            padding-right: 18px;
        }

        .re-history-tag {
            display: inline-flex;
            align-items: center;
            font-size: 10px;
            font-weight: 600;
            padding: 1px 6px;
            border-radius: 999px;
            white-space: nowrap;
            flex-shrink: 0;
            line-height: 1.5;
        }

        .re-history-tag-nolock {
            background: #dbeafe;
            color: #1d4ed8;
        }

        .re-history-tag-repeat {
            background: #3b82f6;
            color: #fff;
        }

        .re-history-tag-risk {
            background: #fee2e2;
            color: #dc2626;
        }

        /* 浮卡内的标签胶囊（稍大） */
        .re-history-hover-card-tags .re-history-tag {
            font-size: 12px;
            padding: 2px 8px;
        }

        /* 月份标题右侧：按标签筛选下拉 */
        .re-history-tag-filter {
            font-size: 11px;
            color: #374151;
            background: #fff;
            border: 1px solid #e5e7eb;
            border-radius: 6px;
            padding: 2px 4px;
            height: 24px;
            cursor: pointer;
            outline: none;
            max-width: 108px;
            flex-shrink: 0;
        }

        .re-history-tag-filter:focus {
            border-color: #93c5fd;
        }

        /* 筛选无结果的空态：保留下拉操作栏，可切换/清除筛选 */
        .re-history-empty-filter {
            display: flex;
            justify-content: center;
            margin-top: 10px;
        }

        .re-history-item-delete {
            position: absolute;
            right: 4px;
            top: 50%;
            transform: translateY(-50%);
            width: 20px;
            height: 20px;
            border: none;
            background: transparent;
            color: #9ca3af;
            border-radius: 4px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            opacity: 0;
            transition: opacity 0.12s ease;
        }

        .re-history-item:hover .re-history-item-delete {
            opacity: 1;
        }

        .re-history-item-delete:hover {
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
        }

        .re-history-item-delete svg {
            width: 12px;
            height: 12px;
        }

        /* Lightbox 模态遮罩：仅放大态点亮，盖住面板（后插入 DOM 同层级居上），点击即收起 */
        .re-history-hover-backdrop,
        .re-risk-detail-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(15, 23, 42, 0.28);
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.18s linear;
            z-index: 2147483647;
        }

        .re-history-hover-backdrop.show,
        .re-risk-detail-backdrop.show {
            opacity: 1;
            pointer-events: auto;
        }

        /* ===== 风控预览详情 Lightbox（V6.7.0）：点击风控预览展开的分组浮窗 ===== */
        .re-risk-detail-card {
            position: fixed;
            width: min(600px, 92vw);
            background: #ffffff;
            border: 1px solid rgba(107, 114, 128, 0.2);
            border-radius: 14px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);
            opacity: 0;
            pointer-events: none;
            transform: scale(0.92);
            transform-origin: left top;
            transition: opacity 0.18s linear, transform 0.18s linear, box-shadow 0.18s linear, left 0.18s linear, top 0.18s linear;
            z-index: 2147483647;
            overflow: hidden;
        }

        .re-risk-detail-card.show {
            opacity: 1;
            pointer-events: auto;
            user-select: text;
            cursor: default;
        }

        /* 放大态：居中屏幕（inline 定位被 !important 覆盖，过渡产生从预览生长到中央的动画） */
        .re-risk-detail-card.zoomed {
            left: 50% !important;
            top: 50% !important;
            transform: translate(-50%, -50%) scale(1);
            transform-origin: center center;
            box-shadow: 0 16px 44px rgba(0, 0, 0, 0.22);
        }

        .re-risk-detail-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 14px 18px 10px;
            border-bottom: 1px solid rgba(107, 114, 128, 0.14);
        }

        .re-risk-detail-title {
            font-size: 15px;
            font-weight: 600;
            color: #18181b;
        }

        .re-risk-detail-close {
            width: 28px;
            height: 28px;
            border: none;
            border-radius: 8px;
            background: rgba(107, 114, 128, 0.08);
            color: #6b7280;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background 0.15s linear, color 0.15s linear;
        }

        .re-risk-detail-close:hover {
            background: rgba(107, 114, 128, 0.16);
            color: #18181b;
        }

        .re-risk-detail-close svg {
            width: 15px;
            height: 15px;
        }

        .re-risk-detail-body {
            padding: 12px 18px 16px;
            overflow-y: auto;
            max-height: calc(72vh - 62px);
        }

        .re-risk-detail-section {
            margin-bottom: 14px;
        }

        .re-risk-detail-section:last-child {
            margin-bottom: 0;
        }

        .re-risk-detail-section-title {
            font-size: 12px;
            font-weight: 600;
            color: #9ca3af;
            margin-bottom: 6px;
            padding-bottom: 4px;
            border-bottom: 1px solid rgba(107, 114, 128, 0.12);
        }

        .re-risk-detail-row {
            display: flex;
            align-items: flex-start;
            gap: 10px;
            padding: 3px 0;
            font-size: 13.5px;
            line-height: 1.55;
        }

        .re-risk-detail-label {
            flex-shrink: 0;
            color: #6b7280;
            white-space: nowrap;
        }

        .re-risk-detail-value {
            flex: 1;
            color: #18181b;
            word-break: break-all;
        }

        .re-risk-detail-row-plain {
            display: block;
            color: #18181b;
        }

        .re-history-hover-card {
            position: fixed;
            width: 300px;
            background: #ffffff;
            border: 1px solid rgba(107, 114, 128, 0.2);
            border-radius: 10px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);
            padding: 10px 12px;
            pointer-events: none;
            opacity: 0;
            transform: translateY(6px) scale(0.9);
            /* 仅合成器属性过渡：left/top/width 等布局属性由 JS 直接定位，不参与动画 */
            transition: opacity 0.16s linear, transform 0.16s linear, box-shadow 0.16s linear;
            z-index: 2147483647;
        }

        .re-history-hover-card.show {
            opacity: 1;
            transform: translateY(0) scale(1);
            transform-origin: left center;
            pointer-events: auto;
            user-select: text;
            cursor: default;
        }

        .re-history-hover-card.flip-left {
            transform-origin: right center;
        }

        /* 点击记录行/小卡片后放大到主面板 60% 大小（39vw × 42vh）居中屏幕，Lightbox 模态：
           点击卡片外部任意处 / 点击卡片本体或 ✕ / 按 Esc 收起（不再依据鼠标移动轨迹判定） */
        .re-history-hover-card.zoomed {
            left: 50% !important;
            top: 50% !important;
            width: 39vw;
            min-height: 42vh;
            padding: 24px 28px;
            transform: translate(-50%, -50%) scale(1);
            transform-origin: center center;
            box-shadow: 0 16px 44px rgba(0, 0, 0, 0.22);
            display: flex;
            flex-direction: column;
            justify-content: center;
            /* Lightbox 放大为一次性动画，保留布局过渡保证放大平滑 */
            transition: opacity 0.16s linear, transform 0.16s linear, box-shadow 0.16s linear, left 0.16s linear, top 0.16s linear, width 0.16s linear, min-height 0.16s linear, padding 0.16s linear;
        }

        .re-history-hover-card.zoomed .re-history-hover-card-name {
            font-size: 22px;
        }

        .re-history-hover-card.zoomed .re-history-hover-card-time {
            font-size: 14px;
        }

        .re-history-hover-card.zoomed .re-history-hover-card-tags {
            margin-top: 10px;
        }

        .re-history-hover-card.zoomed .re-history-hover-card-model,
        .re-history-hover-card.zoomed .re-history-hover-card-shop {
            font-size: 14px;
            padding: 3px 10px;
        }

        .re-history-hover-card.zoomed .re-history-hover-card-remark {
            font-size: 15px;
            max-height: 24vh;
            margin-top: 14px;
            padding: 12px 14px;
        }

        .re-history-hover-card.zoomed .re-history-hover-card-remark-label {
            font-size: 13px;
        }

        /* 放大态右上角 ✕ 收起按钮，小卡片态不显示 */
        .re-history-hover-card-close {
            display: none;
            position: absolute;
            top: 12px;
            right: 14px;
            width: 28px;
            height: 28px;
            border: none;
            border-radius: 8px;
            background: rgba(107, 114, 128, 0.1);
            color: #6b7280;
            cursor: pointer;
            align-items: center;
            justify-content: center;
            padding: 0;
            transition: background 0.15s, color 0.15s;
        }

        .re-history-hover-card-close:hover {
            background: rgba(107, 114, 128, 0.2);
            color: #374151;
        }

        .re-history-hover-card-close svg {
            width: 14px;
            height: 14px;
        }

        .re-history-hover-card.zoomed .re-history-hover-card-close {
            display: flex;
        }

        .re-history-hover-card-head {
            display: flex;
            align-items: baseline;
            gap: 8px;
        }

        .re-history-hover-card-name {
            font-size: 14px;
            font-weight: 600;
            color: #1f2937;
        }

        .re-history-hover-card-time {
            font-size: 11px;
            color: #6b7280;
            font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
        }

        .re-history-hover-card-tags {
            display: flex;
            gap: 6px;
            margin-top: 6px;
            flex-wrap: wrap;
        }

        .re-history-hover-card-model {
            font-size: 11px;
            color: #3b82f6;
            background: rgba(59, 130, 246, 0.1);
            padding: 1px 7px;
            border-radius: 4px;
            white-space: nowrap;
        }

        .re-history-hover-card-shop {
            font-size: 11px;
            color: #6b7280;
            background: rgba(107, 114, 128, 0.1);
            padding: 1px 7px;
            border-radius: 4px;
            white-space: nowrap;
        }

        .re-history-hover-card-remark {
            margin-top: 8px;
            padding: 6px 8px;
            background: rgba(243, 244, 246, 0.9);
            border-left: 2px solid #3b82f6;
            border-radius: 6px;
            font-size: 11px;
            color: #4b5563;
            line-height: 1.6;
            word-break: break-all;
            max-height: 120px;
            overflow-y: auto;
        }

        .re-history-hover-card-remark-label {
            display: block;
            font-size: 10px;
            font-weight: 600;
            color: #3b82f6;
            margin-bottom: 2px;
        }

        .re-form-section {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        .re-form-group,
        .re-info-card {
            background: var(--re-comp-bg, rgba(255, 255, 255, 0.8));
            border-radius: 10px;
            padding: 14px;
            border: 1px solid rgba(107, 114, 128, 0.15);
        }

        .re-form-title {
            font-size: 13px;
            font-weight: 600;
            color: #374151;
            margin-bottom: 12px;
            padding-bottom: 8px;
            border-bottom: 1px solid rgba(107, 114, 128, 0.15);
        }

        .re-analysis-container {
            display: flex;
            flex-direction: column;
            gap: 0;
            padding: 20px;
            height: 100%;
            overflow-y: auto;
        }

        .re-analysis-section {
            display: flex;
            flex-direction: column;
            gap: 14px;
        }

        .re-analysis-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .re-analysis-title {
            font-size: 15px;
            font-weight: 600;
            color: #1f2937;
        }

        .re-chart-card {
            background: #fff;
            border-radius: 10px;
            padding: 16px;
            border: 1px solid rgba(107, 114, 128, 0.12);
            position: relative;
        }

        .re-chart-tooltip {
            position: absolute;
            background: rgba(31, 41, 55, 0.95);
            color: #fff;
            padding: 6px 10px;
            border-radius: 6px;
            font-size: 11px;
            pointer-events: none;
            z-index: 100;
            white-space: nowrap;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
            transform: translateX(-50%);
        }

        .re-chart-tooltip::after {
            content: '';
            position: absolute;
            bottom: -5px;
            left: 50%;
            transform: translateX(-50%);
            border-left: 5px solid transparent;
            border-right: 5px solid transparent;
            border-top: 5px solid rgba(31, 41, 55, 0.95);
        }

        /* 总览卡（分析页顶部独立行） */
        .re-analysis-overview {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 10px;
            margin-bottom: 16px;
        }

        .re-ov-card {
            background: #fff;
            border-radius: 10px;
            padding: 12px 14px;
            border: 1px solid rgba(107, 114, 128, 0.1);
        }

        .re-ov-card.re-stat-high {
            border-left: 3px solid #10b981;
        }

        .re-ov-card.re-stat-low {
            border-left: 3px solid #f59e0b;
        }

        .re-ov-value {
            font-size: 22px;
            font-weight: 600;
            color: #374151;
            line-height: 1.2;
        }

        .re-ov-value .re-ov-unit {
            font-size: 13px;
            color: #9ca3af;
            font-weight: 400;
        }

        .re-ov-label {
            font-size: 11px;
            color: #9ca3af;
            margin-top: 2px;
        }

        .re-ov-delta {
            font-size: 11px;
            font-weight: 600;
            margin-top: 4px;
        }

        .re-ov-delta.up { color: #10b981; }
        .re-ov-delta.down { color: #ef4444; }
        .re-ov-delta.flat { color: #9ca3af; font-weight: 400; }

        /* 分析页顶部全局范围栏（范围选择器联动所有图表与 KPI） */
        .re-analysis-topbar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            flex-wrap: wrap;
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(96, 165, 250, 0.05) 100%);
            border: 1px solid rgba(107, 114, 128, 0.15);
            border-radius: 10px;
            padding: 10px 16px;
            margin-bottom: 16px;
        }

        .re-analysis-pagetitle {
            font-size: 15px;
            font-weight: 600;
            color: #374151;
        }

        /* 订单趋势 + 机型审核量 双列并排（面板宽度不足时自动退化为单列） */
        .re-analysis-two {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
            gap: 12px;
        }

        /* 通过率 KPI 卡（绿边绿字） */
        .re-ov-card.re-stat-rate {
            border-left: 3px solid #16a34a;
        }

        .re-ov-value.re-ov-rate {
            color: #16a34a;
        }

        /* 通过率波动图图例 */
        .re-rate-legend {
            display: flex;
            gap: 10px;
            margin-left: auto;
        }

        .re-rate-lg {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            font-size: 11px;
            color: #6b7280;
        }

        .re-rate-dot {
            width: 8px;
            height: 8px;
            border-radius: 999px;
            flex-shrink: 0;
        }

        .re-rate-dot.g { background: #16a34a; }
        .re-rate-dot.r { background: #dc2626; }
        .re-rate-dot.h { background: none; border: 1px dashed #9ca3af; }

        /* 范围分段标签 */
        .re-range-tabs {
            display: flex;
            gap: 4px;
            margin-left: auto;
        }

        .re-rtab {
            height: 26px;
            padding: 0 12px;
            border: 1px solid rgba(107, 114, 128, 0.25);
            border-radius: 6px;
            background: #fff;
            color: #6b7280;
            font-size: 12px;
            font-family: inherit;
            cursor: pointer;
            transition: background-color 0.1s ease, border-color 0.1s ease, color 0.1s ease;
        }

        .re-rtab:hover {
            border-color: #3b82f6;
            color: #3b82f6;
        }

        .re-rtab.on {
            background: #3b82f6;
            border-color: #3b82f6;
            color: #fff;
            font-weight: 600;
        }

        /* 机型横向条形图 */
        .re-model-chart-wrap {
            background: #fff;
            border-radius: 10px;
            padding: 14px 16px;
            border: 1px solid rgba(107, 114, 128, 0.12);
            display: grid;
            gap: 6px;
        }

        .re-model-empty {
            text-align: center;
            color: #9ca3af;
            font-size: 13px;
            padding: 30px 0;
        }

        .re-mbar-item {
            display: grid;
            gap: 4px;
        }

        .re-mbar-row {
            display: grid;
            grid-template-columns: 120px 1fr 84px;
            align-items: center;
            gap: 10px;
            padding: 3px 4px;
            border-radius: 6px;
            cursor: pointer;
            transition: background 0.1s ease;
        }

        .re-mbar-row:hover {
            background: rgba(59, 130, 246, 0.06);
        }

        .re-mbar-row.expanded {
            background: rgba(59, 130, 246, 0.08);
        }

        .re-mbar-name {
            font-size: 12px;
            font-weight: 600;
            color: #374151;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .re-mbar-track {
            height: 22px;
            border-radius: 5px;
            background: rgba(107, 114, 128, 0.08);
            overflow: hidden;
        }

        .re-mbar-fill {
            height: 100%;
            border-radius: 5px;
            display: flex;
            align-items: center;
            padding-left: 8px;
            color: #fff;
            font-size: 11px;
            font-weight: 600;
            white-space: nowrap;
            transition: width 0.5s ease;
        }

        .re-mbar-meta {
            font-size: 11px;
            color: #9ca3af;
            text-align: right;
            font-variant-numeric: tabular-nums;
        }

        .re-mbar-meta b {
            color: #4b5563;
        }

        /* 展开态：机型每日审核量柱状图 */
        .re-mdaily-box {
            display: flex;
            align-items: flex-end;
            gap: 3px;
            height: 64px;
            padding: 6px 6px 0;
            margin-left: 130px;
            margin-right: 94px;
            border-left: 1px solid rgba(107, 114, 128, 0.15);
            border-bottom: 1px solid rgba(107, 114, 128, 0.15);
            border-radius: 0 0 4px 4px;
            position: relative;
        }

        .re-mdaily-col {
            flex: 1;
            min-width: 0;
            background: linear-gradient(180deg, #60a5fa, #3b82f6);
            border-radius: 2px 2px 0 0;
            position: relative;
            transition: filter 0.1s ease;
            animation: reMbarColIn 0.3s ease both;
        }

        @keyframes reMbarColIn {
            from { transform: scaleY(0); transform-origin: bottom; }
            to { transform: scaleY(1); transform-origin: bottom; }
        }

        .re-mdaily-col.zero {
            background: rgba(107, 114, 128, 0.15);
        }

        .re-mdaily-col:hover {
            filter: brightness(1.15);
        }

        /* 悬停提示 */
        .re-mdaily-col::before {
            content: attr(data-tip);
            position: absolute;
            bottom: calc(100% + 6px);
            left: 50%;
            transform: translateX(-50%);
            background: rgba(31, 41, 55, 0.95);
            color: #fff;
            font-size: 10px;
            padding: 3px 7px;
            border-radius: 4px;
            white-space: nowrap;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.1s ease;
            z-index: 5;
        }

        .re-mdaily-col:hover::before {
            opacity: 1;
        }

        /* 日期标签（挂在柱子下方，稀疏显示） */
        .re-mdaily-col::after {
            content: attr(data-label);
            position: absolute;
            top: calc(100% + 3px);
            left: 50%;
            transform: translateX(-50%);
            font-size: 9px;
            color: #9ca3af;
            white-space: nowrap;
        }

        .re-mbar-item:has(.re-mdaily-box) {
            padding-bottom: 18px;
        }

        .re-analysis-divider {
            height: 1px;
            background: rgba(107, 114, 128, 0.15);
            margin: 18px 0;
        }

        .re-model-legend {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            padding: 10px 12px;
            background: #fff;
            border-radius: 8px;
            border: 1px solid rgba(107, 114, 128, 0.1);
        }

        .re-legend-item {
            display: flex;
            align-items: center;
            gap: 5px;
            font-size: 11px;
            color: #4b5563;
            cursor: pointer;
            padding: 3px 6px;
            border-radius: 4px;
        }

        .re-legend-item:hover {
            background: rgba(0, 0, 0, 0.04);
        }

        .re-legend-color {
            width: 10px;
            height: 10px;
            border-radius: 2px;
        }

        .re-modal-day-edit {
            width: 320px;
        }

        .re-day-edit-info {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 13px;
            color: #4b5563;
            margin-bottom: 10px;
        }

        .re-day-edit-info strong {
            color: #1f2937;
        }

        .re-day-edit-row {
            margin-bottom: 12px;
        }

        .re-day-edit-row label {
            font-size: 13px;
            color: #4b5563;
        }

        .re-day-edit-checkbox {
            display: flex;
            align-items: center;
            gap: 8px;
            cursor: pointer;
        }

        .re-day-edit-checkbox input[type="checkbox"] {
            width: 16px;
            height: 16px;
            accent-color: #f97316;
            cursor: pointer;
        }

        .re-day-edit-input {
            width: 100%;
            padding: 8px 10px;
            border: 1px solid rgba(107, 114, 128, 0.25);
            border-radius: 6px;
            font-size: 13px;
            color: #1f2937;
            background: #fff;
            margin-top: 6px;
            outline: none;
        }

        .re-day-edit-input:focus {
            border-color: #3b82f6;
            box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15);
        }

        /* ==================== 设置：布局、分组、控件 ====================
           仅作用于设置区；字体保留 px 声明，继续参与现有字号缩放。
           公共变量集中控制间距、描边和圆角，状态选择器保留在组件旁。 */
        #re-page-settings {
            container: re-settings-page / inline-size;
        }

        .re-settings-container {
            --re-settings-gap: 14px;
            --re-settings-radius: 12px;
            --re-settings-border: rgba(107, 114, 128, 0.12);
            --re-settings-divider: rgba(107, 114, 128, 0.08);
            display: grid;
            align-items: start;
            gap: var(--re-settings-gap);
            min-width: 0;
        }

        /* 页签采用轻量下划线导航，不随面板宽度拉伸。 */
        .re-settings-tabs {
            display: flex;
            align-items: center;
            gap: 24px;
            padding: 0 2px;
            border-bottom: 1px solid rgba(107, 114, 128, 0.16);
        }

        .re-settings-tab {
            position: relative;
            flex: 0 0 auto;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 7px;
            min-width: 0;
            padding: 11px 2px 13px;
            font-size: 13px;
            font-weight: 600;
            line-height: 1.5;
            color: #6b7280;
            background: transparent;
            border: none;
            border-radius: 0;
            cursor: pointer;
            transition: color .15s;
        }

        .re-settings-tab::after {
            content: '';
            position: absolute;
            right: 0;
            bottom: -1px;
            left: 0;
            height: 2px;
            border-radius: 2px;
            background: transparent;
        }

        .re-settings-tab svg {
            width: 15px;
            height: 15px;
            flex-shrink: 0;
            stroke: currentColor;
        }

        .re-settings-tab:hover {
            color: #374151;
        }

        .re-settings-tab.active {
            color: var(--re-accent-dark, #2563eb);
        }

        .re-settings-tab.active::after {
            background: currentColor;
        }

        .re-settings-tab:focus-visible {
            outline: 2px solid var(--re-accent-dark, #2563eb);
            outline-offset: 3px;
        }

        .re-settings-content {
            min-width: 0;
            container: re-settings-body / inline-size;
        }

        .re-settings-panel {
            display: none;
        }

        .re-settings-panel.active {
            display: block;
        }

        .re-set2-grid {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: var(--re-settings-gap);
            align-items: stretch;
        }

        .re-set2-card,
        .re-set2-staff,
        .re-appearance-preview {
            min-width: 0;
            background: rgba(255, 255, 255, 0.7);
            border: 1px solid var(--re-settings-border);
            border-radius: var(--re-settings-radius);
        }

        .re-set2-card {
            overflow: hidden;
        }

        .re-set2-card-full {
            grid-column: 1 / -1;
        }

        .re-set2-card-head {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 12px 14px;
            background: rgba(107, 114, 128, 0.04);
        }

        .re-set2-dot {
            width: 7px;
            height: 7px;
            border-radius: 999px;
            flex-shrink: 0;
        }

        .re-set2-card-name {
            font-size: 12px;
            font-weight: 600;
            color: #4b5563;
            letter-spacing: 0.5px;
        }

        .re-set2-card-count {
            margin-left: auto;
            font-size: 10px;
            color: #6b7280;
            background: rgba(107, 114, 128, 0.08);
            padding: 2px 7px;
            border-radius: 999px;
        }

        .re-set2-row,
        .re-set2-slot,
        .re-set2-slider-row,
        .re-set2-staff {
            display: flex;
            align-items: center;
            gap: 10px;
            min-width: 0;
            padding: 12px 14px;
        }

        .re-set2-row,
        .re-set2-half,
        .re-set2-slider-row {
            border-top: 1px solid var(--re-settings-divider);
        }

        .re-set2-line {
            flex: 1;
            min-width: 0;
            display: flex;
            flex-direction: column;
            gap: 4px;
        }

        .re-set2-inline-desc {
            font-size: 11px;
            line-height: 1.5;
            color: #6b7280;
            overflow-wrap: anywhere;
        }

        .re-set2-half {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
        }

        .re-set2-half > .re-set2-slot + .re-set2-slot {
            border-top: 1px solid var(--re-settings-divider);
        }

        .re-set2-slot .re-range-slider,
        .re-set2-slider-row .re-range-slider {
            flex: 1;
            min-width: 0;
        }

        .re-set2-slider-row .re-setting-name {
            flex-shrink: 0;
        }

        .re-set2-staff {
            margin-top: var(--re-settings-gap);
            cursor: pointer;
            transition: background .15s, border-color .15s;
        }

        .re-set2-staff:hover {
            background: rgba(255, 255, 255, 0.9);
            border-color: rgba(107, 114, 128, 0.2);
        }

        .re-set2-row .re-setting-icon,
        .re-set2-slot .re-setting-icon,
        .re-set2-staff .re-setting-icon {
            width: 30px;
            height: 30px;
            border-radius: 8px;
        }

        .re-set2-row .re-setting-icon svg,
        .re-set2-slot .re-setting-icon svg,
        .re-set2-staff .re-setting-icon svg {
            width: 15px;
            height: 15px;
        }

        /* 设置开关统一 44×24；开关颜色与 checked 状态沿用全局规则。 */
        .re-set2-row .re-switch-small,
        .re-set2-slot .re-switch-small,
        .re-appearance-main .re-switch-small {
            transform: none;
            width: 44px;
            height: 24px;
            flex-shrink: 0;
        }

        .re-set2-row .re-switch-small .re-switch-slider,
        .re-set2-slot .re-switch-small .re-switch-slider,
        .re-appearance-main .re-switch-small .re-switch-slider {
            border-radius: 24px;
        }

        .re-set2-row .re-switch-small .re-switch-slider:before,
        .re-set2-slot .re-switch-small .re-switch-slider:before,
        .re-appearance-main .re-switch-small .re-switch-slider:before {
            width: 18px;
            height: 18px;
            left: 3px;
            bottom: 3px;
        }

        .re-set2-row .re-switch-small input:checked + .re-switch-slider:before,
        .re-set2-slot .re-switch-small input:checked + .re-switch-slider:before,
        .re-appearance-main .re-switch-small input:checked + .re-switch-slider:before {
            transform: translateX(20px);
        }

        /* 测试按钮与开关同行，开关始终对齐卡片右侧。 */
        #re-settings-basic .re-appearance-control {
            flex-direction: row;
            justify-content: flex-end;
            gap: 8px;
            flex-shrink: 0;
        }

        .re-zhima-test-btn {
            display: inline-block;
            padding: 0;
            border: none;
            background: none;
            font-size: 11px;
            font-weight: 600;
            color: #3b82f6;
            cursor: pointer;
            transition: color .15s;
        }

        .re-zhima-test-btn:hover {
            color: #2563eb;
            text-decoration: underline;
        }

        .re-zhima-test-btn:disabled {
            cursor: not-allowed;
            opacity: 0.6;
            color: #6b7280;
            text-decoration: none;
        }

        /* 两张基础卡片共享标题及三条设置行的自然高度。 */
        @container re-settings-body (min-width: 760px) {
            .re-set2-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
            #re-settings-basic .re-set2-card:not(.re-set2-card-full) {
                display: grid;
                grid-template-rows: subgrid;
                grid-row: span 4;
                row-gap: 0;
            }
            #re-settings-basic .re-set2-half {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
            #re-settings-basic .re-set2-half > .re-set2-slot + .re-set2-slot {
                border-top: none;
                border-left: 1px solid var(--re-settings-divider);
            }
        }

        /* 系统卡片第三个设置项独占一整行，避免留下半格边框。 */
        #re-settings-basic .re-set2-half > .re-set2-slot:nth-child(3) {
            grid-column: 1 / -1;
            border-top: 1px solid var(--re-settings-divider);
            border-left: none;
        }

        .re-setting-icon {
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 8px;
            flex-shrink: 0;
        }

        .re-setting-icon svg {
            width: 18px;
            height: 18px;
            stroke-width: 2;
        }

        .re-setting-icon-blue {
            background: rgba(59, 130, 246, 0.1);
        }

        .re-setting-icon-blue svg {
            stroke: #3b82f6;
        }

        .re-setting-icon-green {
            background: rgba(34, 197, 94, 0.1);
        }

        .re-setting-icon-green svg {
            stroke: #22c55e;
        }

        .re-setting-icon-purple {
            background: rgba(168, 85, 247, 0.1);
        }

        .re-setting-icon-purple svg {
            stroke: #a855f7;
        }

        .re-setting-icon-orange {
            background: rgba(249, 115, 22, 0.1);
        }

        .re-setting-icon-orange svg {
            stroke: #f97316;
        }

        .re-setting-icon-cyan {
            background: rgba(6, 182, 212, 0.1);
        }

        .re-setting-icon-cyan svg {
            stroke: #06b6d4;
        }

        .re-setting-icon-red {
            background: rgba(239, 68, 68, 0.1);
        }

        .re-setting-icon-red svg {
            stroke: #ef4444;
        }

        .re-setting-icon-indigo {
            background: rgba(99, 102, 241, 0.1);
        }

        .re-setting-icon-indigo svg {
            stroke: #6366f1;
        }

        .re-setting-name {
            font-size: 13px;
            font-weight: 500;
            color: #374151;
            display: block;
        }

        .re-switch-small {
            transform: scale(0.85);
            transform-origin: right center;
        }

        /* 外观：窄面板先显示控件，再显示预览；宽面板双栏。 */
        .re-appearance-cols {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: var(--re-settings-gap);
            align-items: start;
        }

        .re-appearance-main {
            min-width: 0;
            display: grid;
            gap: var(--re-settings-gap);
            container: re-appearance-controls / inline-size;
        }

        .re-appearance-main .re-set2-row {
            display: grid;
            grid-template-columns: 30px minmax(0, 1fr) minmax(180px, 220px);
        }

        .re-appearance-main .re-appearance-control {
            min-width: 0;
            width: 100%;
            max-width: none !important;
            justify-content: flex-end;
            flex-wrap: wrap;
        }

        .re-appearance-main .re-filename-text {
            flex: 1 0 100%;
            max-width: none;
            text-align: right;
        }

        .re-appearance-main .re-filename-text:empty {
            display: none;
        }

        .re-appearance-main .re-set2-slider-row,
        .re-appearance-main .re-set2-slot:has(> .re-range-slider) {
            display: grid;
            grid-template-columns: minmax(6.5em, auto) minmax(0, 1fr) 3.5em;
        }

        .re-appearance-main .re-range-slider {
            width: 100%;
            min-width: 0;
            margin: 0;
        }

        .re-appearance-main .re-opacity-text {
            min-width: 0;
            text-align: right;
            font-variant-numeric: tabular-nums;
        }

        .re-appearance-side {
            min-width: 0;
        }

        @container re-settings-body (min-width: 1000px) {
            .re-appearance-cols {
                grid-template-columns: minmax(0, 1fr) 260px;
            }
            .re-appearance-side {
                position: sticky;
                top: 0;
            }
        }

        @container re-appearance-controls (min-width: 640px) {
            .re-appearance-main .re-color-grid {
                grid-template-columns: repeat(4, minmax(0, 1fr));
            }
            .re-set2-half {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
            .re-set2-half > .re-set2-slot + .re-set2-slot {
                border-top: none;
                border-left: 1px solid var(--re-settings-divider);
            }
        }

        @container re-appearance-controls (max-width: 520px) {
            .re-appearance-main .re-set2-row {
                grid-template-columns: 30px minmax(0, 1fr);
            }
            .re-appearance-main .re-appearance-control {
                grid-column: 2 / -1;
            }
        }

        /* 配色控件：色块、重置按钮与名称保持成组。 */
        .re-color-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px 16px;
            padding: 14px;
        }

        .re-color-cell {
            display: flex;
            flex-direction: column;
            gap: 6px;
            min-width: 0;
        }

        .re-color-cell-ctl {
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .re-color-cell-ctl .re-color-picker {
            flex: 1;
            min-width: 0;
            width: auto;
        }

        .re-color-label {
            font-size: 11px;
            color: #6b7280;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .re-appearance-control {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        /* 紧凑圆形重置按钮：替代占宽的「重置」文字按钮 */
        .re-reset-icon-btn {
            width: 26px;
            height: 26px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            border: 1px solid #d1d5db;
            border-radius: 50%;
            background: #f9fafb;
            color: #6b7280;
            cursor: pointer;
            flex-shrink: 0;
            transition: background .15s, color .15s, border-color .15s, transform .25s;
        }

        .re-reset-icon-btn:hover {
            background: #f3f4f6;
            color: #374151;
            border-color: #9ca3af;
            transform: rotate(-60deg);
        }

        .re-reset-icon-btn svg {
            width: 13px;
            height: 13px;
            stroke-width: 2;
        }

        .re-appearance-preview {
            padding: 16px;
        }

        .re-appearance-preview-title {
            font-size: 12px;
            font-weight: 500;
            color: #6b7280;
            margin-bottom: 12px;
            display: block;
        }

        .re-color-picker {
            width: 50px;
            height: 32px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            cursor: pointer;
            padding: 2px;
            background: #fff;
        }

        .re-color-picker::-webkit-color-swatch-wrapper {
            padding: 2px;
        }

        .re-color-picker::-webkit-color-swatch {
            border: none;
            border-radius: 4px;
        }

        /* 上传按钮：中性灰描边，与设置区其他按钮统一 */
        .re-file-upload-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 5px 12px;
            font-size: 12px;
            color: #374151;
            background: #f3f4f6;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            cursor: pointer;
            transition: background .15s, border-color .15s;
        }

        .re-file-upload-btn:hover {
            background: #e5e7eb;
            border-color: #9ca3af;
        }

        .re-filename-text {
            font-size: 12px;
            color: #6b7280;
            max-width: 150px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .re-range-slider {
            width: 140px;
            height: 6px;
            -webkit-appearance: none;
            appearance: none;
            background: #e5e7eb;
            border-radius: 3px;
            outline: none;
        }

        .re-range-slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 16px;
            height: 16px;
            background: #3b82f6;
            border-radius: 50%;
            cursor: pointer;
            box-shadow: 0 2px 6px rgba(59, 130, 246, 0.3);

        }

        .re-range-slider::-webkit-slider-thumb:hover {
            transform: scale(1.15);
        }

        .re-opacity-text {
            font-size: 13px;
            color: #374151;
            font-weight: 500;
            min-width: 40px;
        }

        .re-preview-card {
            width: 100%;
            height: 120px;
            border-radius: 10px;
            overflow: hidden;
            border: 2px solid #e5e7eb;
            position: relative;
        }

        .re-preview-inner {
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, #e8eaed 0%, #d1d5db 50%, #e5e7eb 100%);
            position: relative;
        }

        .re-btn-sm {
            padding: 6px 12px;
            font-size: 12px;
            color: #374151;
            background: #f3f4f6;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            cursor: pointer;
        }

        .re-btn-sm:hover {
            background: #e5e7eb;
            border-color: #9ca3af;
        }

        .re-repeat-order-fields {
            display: flex;
            flex-direction: column;
            gap: 3px;
            font-size: 12px;
            color: #6b7280;
            margin-top: 4px;
            word-break: break-all;
        }

        .re-repeat-strong {
            color: #1f2937;
            font-weight: 600;
        }

        .re-repeat-serial {
            color: #dc2626;
            font-weight: 600;
        }

        /* 非「已买断」状态：订单号标红 */
        .re-repeat-order-no-red {
            color: #dc2626;
            font-weight: 600;
        }

        /* 未完结胶囊（订单号右侧，非「已买断」状态显示） */
        .re-repeat-unfinished-badge {
            display: inline-block;
            background: #fef2f2;
            color: #dc2626;
            border: 1px solid #fecaca;
            font-size: 11px;
            font-weight: 600;
            padding: 0 6px;
            border-radius: 4px;
            margin-left: 6px;
            vertical-align: middle;
            white-space: nowrap;
            cursor: pointer;
            transition: background .15s, border-color .15s;
        }

        .re-repeat-unfinished-badge:hover {
            background: #fee2e2;
            border-color: #fca5a5;
        }

        .re-current-order-badge {
            display: inline-block;
            background: #eff6ff;
            color: #2563eb;
            border: 1px solid #bfdbfe;
            font-size: 11px;
            font-weight: 600;
            padding: 0 6px;
            border-radius: 4px;
            margin-left: 6px;
            vertical-align: middle;
        }

        .re-model-order-current {
            background: rgba(59, 130, 246, 0.06);
            border-color: rgba(59, 130, 246, 0.35);
            border-left: 3px solid #3b82f6;
        }

        .re-model-order-current:hover {
            background: rgba(59, 130, 246, 0.1);
            border-color: rgba(59, 130, 246, 0.45);
        }

        .re-repeat-order-actions {
            display: flex;
            flex-direction: column;
            gap: 6px;
            flex-shrink: 0;
        }

        .re-btn-sm-primary {
            color: #fff !important;
            background: #3b82f6 !important;
            border-color: #3b82f6 !important;
        }

        .re-btn-sm-primary:hover {
            background: #2563eb !important;
            border-color: #2563eb !important;
        }

        .re-btn-danger {
            color: #dc2626 !important;
            background: #fef2f2 !important;
            border-color: #fca5a5 !important;
        }

        .re-btn-danger:hover {
            background: #fee2e2 !important;
            border-color: #ef4444 !important;
        }

        .re-form-label {
            font-size: 12px;
            color: #6b7280;
            font-weight: 500;
        }

        .re-form-inline {
            display: flex;
            align-items: center;
            gap: 10px;
            flex-wrap: wrap;
        }

        .re-form-work {
            flex: 1;
            min-width: 0;
            gap: 8px;
        }

        .re-form-work .re-switch-content {
            flex: 1;
            min-width: 0;
        }

        #re-work-content {
            flex: 1;
            min-width: 0;
        }

        #re-work-proof {
            flex: 0 0 auto;
            min-width: 0;
        }

        .re-form-row {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .re-form-item-inline {
            display: flex;
            align-items: center;
            gap: 10px;
            min-height: 38px;
        }

        .re-form-item-work {
            flex: 1;
            min-width: 0;
            min-height: 38px;
        }

        .re-form-item-inline .re-form-label {
            margin: 0;
            white-space: nowrap;
        }

        .re-flow-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 10px;
        }

        .re-flow-grid-4 {
            grid-template-columns: repeat(4, 1fr);
        }

        .re-flow-grid-5 {
            grid-template-columns: repeat(10, minmax(0, 1fr));
        }

        .re-flow-grid-2 {
            grid-template-columns: repeat(2, 1fr);
        }

        .re-flow-item {
            display: flex;
            align-items: center;
            min-width: 0;
            gap: 8px;
        }

        .re-flow-item .re-price-wrapper {
            flex: 1;
            min-width: 0;
        }

        .re-flow-item-full {
            grid-column: 1 / -1;
        }

        /* 10 列轨道：普通字段跨 2 列 = 原 5 列宽度的 1/5；
           手机成本/指导价格各跨 2 列，共租情况跨 6 列，三者并成一行；
           其他备注独占一整行 */
        .re-flow-grid-5 > .re-flow-item {
            grid-column: span 2;
        }

        .re-flow-grid-5 > .re-flow-item.re-flow-item-share {
            grid-column: span 6;
        }

        .re-flow-grid-5 > .re-flow-item.re-flow-item-full {
            grid-column: 1 / -1;
        }

        .re-flow-item .re-form-label {
            margin: 0;
            white-space: nowrap;
            min-width: auto;
        }

        .re-flow-item .re-input {
            flex: 1;
            min-width: 60px;
        }

        /* ===== 缺口描边（notched outline）输入框 V8.1.6 ===== */
        .re-notch {
            position: relative;
            display: block;
            min-width: 0;
            min-inline-size: 0;
            margin: 0;
            padding: 0;
            border: 0;
            background: transparent;
        }

        .re-notch > .re-form-label {
            position: absolute;
            top: 0;
            left: 11px;
            z-index: 2;
            transform: translateY(-50%);
            padding: 0 5px;
            background:
                linear-gradient(to bottom, rgba(255, 255, 255, 0) 50%, var(--re-input-bg, rgba(255, 255, 255, 0.9)) 50%),
                var(--re-comp-bg, rgba(255, 255, 255, 0.8));
            font-size: 11px;
            font-weight: 500;
            line-height: 1;
            color: #6b7280;
            white-space: nowrap;
            pointer-events: none;
            transition: color 0.15s ease;
        }

        .re-notch > .re-input,
        .re-notch > .re-price-wrapper {
            width: 100%;
            min-width: 0;
            height: 40px;
            border: 1px solid rgba(107, 114, 128, 0.3);
            border-radius: 8px;
            background: var(--re-input-bg, rgba(255, 255, 255, 0.9));
            transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
        }

        .re-notch > .re-input {
            padding: 0 10px;
            font-size: 13px;
            line-height: 1.2;
            color: #374151;
            outline: none;
        }

        .re-notch > .re-price-wrapper {
            display: flex;
            align-items: center;
            gap: 4px;
            padding: 0 8px;
        }

        .re-notch > .re-price-wrapper > .re-input {
            flex: 1 1 60px;
            width: auto;
            height: 100%;
            min-height: 0;
            padding: 0 4px !important;
            border: 0 !important;
            border-radius: 0;
            background: transparent !important;
            box-shadow: none !important;
        }

        .re-notch > .re-price-wrapper .re-price-diff {
            margin-left: 0;
            font-size: 11px;
            white-space: nowrap;
        }

        .re-notch:hover > .re-input,
        .re-notch:hover > .re-price-wrapper {
            border-color: rgba(107, 114, 128, 0.55);
        }

        .re-notch:focus-within > .re-input,
        .re-notch:focus-within > .re-price-wrapper {
            border-color: var(--re-switch-on-1, #3b82f6);
            box-shadow: 0 0 0 3px var(--re-focus-ring, rgba(59, 130, 246, 0.1));
        }

        .re-notch:focus-within > .re-form-label {
            color: var(--re-switch-on-1, #3b82f6);
        }

        .re-notch > .re-input::placeholder {
            color: transparent;
            transition: color 0.15s ease;
        }

        .re-notch:focus-within > .re-input::placeholder,
        .re-notch > .re-price-input::placeholder {
            color: #9ca3af;
        }

        .re-notch > .re-price-input {
            padding-right: 32px !important;
        }

        .re-price-suggest-toggle {
            position: absolute;
            right: 5px;
            top: 50%;
            z-index: 3;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
            padding: 0;
            border: 0;
            border-radius: 6px;
            background: transparent;
            color: #9ca3af;
            cursor: pointer;
            transform: translateY(-50%);
            transition: color 0.15s ease, background-color 0.15s ease;
        }

        .re-price-suggest-toggle:hover {
            color: var(--re-switch-on-1, #3b82f6);
            background: rgba(59, 130, 246, 0.1);
        }

        .re-price-suggest-toggle:disabled {
            opacity: 0.35;
            cursor: default;
        }

        .re-price-suggest-toggle svg {
            width: 14px;
            height: 14px;
            pointer-events: none;
            transition: transform 0.15s ease;
        }

        .re-price-suggest-toggle[aria-expanded="true"] svg {
            transform: rotate(180deg);
        }

        /* 只读字段：虚线描边 + 浅灰底，与可编辑项区分 */
        .re-notch-readonly > .re-input,
        .re-notch-readonly > .re-price-wrapper {
            border-style: dashed;
            border-color: rgba(107, 114, 128, 0.35);
            background: rgba(107, 114, 128, 0.1);
        }

        .re-notch-readonly > .re-form-label {
            color: #9ca3af;
        }

        .re-notch-readonly > .re-price-wrapper > .re-input,
        .re-notch-readonly > .re-input {
            color: #6b7280;
            cursor: not-allowed;
        }

        /* 指导价格自带 re-guide-price-input 的透明样式，这里恢复完整缺口输入框外观 */
        .re-notch > .re-input.re-guide-price-input {
            padding: 0 10px !important;
            border: 1px solid rgba(107, 114, 128, 0.3) !important;
            background: var(--re-input-bg, rgba(255, 255, 255, 0.9)) !important;
            box-shadow: none !important;
        }

        .re-notch-readonly > .re-input.re-guide-price-input {
            border-style: dashed !important;
            border-color: rgba(107, 114, 128, 0.35) !important;
            background: rgba(107, 114, 128, 0.1) !important;
        }

        .re-input,
        .re-select,
        .re-multi-select-header {
            padding: 8px 12px;
            border: 1px solid rgba(107, 114, 128, 0.3);
            border-radius: 6px;
            font-size: 13px;
            color: #374151;
            background: var(--re-input-bg, rgba(255, 255, 255, 0.9));
        }

        .re-input {
            flex: 1;
            min-width: 60px;
            width: 100%;
        }

        .re-input:focus,
        .re-select:focus {
            outline: none;
            border-color: var(--re-switch-on-1, #3b82f6);
            box-shadow: 0 0 0 3px var(--re-focus-ring, rgba(59, 130, 246, 0.1));
        }

        .re-input[readonly] {
            background: rgba(107, 114, 128, 0.1);
            cursor: not-allowed;
        }

        .re-input-small {
            width: 80px;
        }

        .re-input-mini {
            flex: 0 0 auto;
            width: 75px;
            min-width: 60px;
        }

        .re-select {
            flex: 1;
            min-width: 80px;
            cursor: pointer;
        }

        .re-input-small,
        .re-select-small {
            flex: 0 0 auto;
            min-width: 60px;
        }

        .re-select-small {
            width: 70px;
        }

        .re-old-device-select {
            width: auto;
            min-width: 110px;
        }

        .re-multi-select {
            position: relative;
            display: inline-block;
            min-width: 200px;
            max-width: 280px;
            vertical-align: middle;
        }

        .re-multi-select-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            cursor: pointer;
            gap: 8px;
        }

        .re-multi-select-header:hover {
            border-color: var(--re-switch-on-1, #3b82f6);
        }

        .re-multi-select.open .re-multi-select-header {
            border-color: var(--re-switch-on-1, #3b82f6);
            box-shadow: 0 0 0 3px var(--re-focus-ring, rgba(59, 130, 246, 0.1));
        }

        .re-multi-select-text {
            flex: 1;
            min-width: 0;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .re-multi-select-arrow {
            width: 14px;
            height: 14px;
            color: #9ca3af;
            flex-shrink: 0;
            transition: transform 0.15s ease;
        }

        .re-multi-select.open .re-multi-select-arrow {
            transform: rotate(180deg);
        }

        /* 宽下拉面板：挂 body、fixed 定位（JS 计算坐标），560px 两列网格 */
        .re-multi-select-dropdown {
            position: fixed;
            width: 560px;
            max-width: calc(100vw - 16px);
            background: #ffffff;
            border: 1px solid rgba(107, 114, 128, 0.2);
            border-radius: 10px;
            box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
            z-index: 2147483647;
            display: none;
        }

        .re-multi-select-dropdown.open {
            display: block;
            animation: reMsDdIn 0.14s ease;
        }

        @keyframes reMsDdIn {
            from { opacity: 0; transform: translateY(-4px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .re-multi-select-items {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 4px;
            padding: 6px;
            max-height: 320px;
            overflow-y: auto;
        }

        .re-multi-select-item {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 10px 12px;
            border-radius: 6px;
            cursor: pointer;
            transition: background 0.1s ease;
            min-width: 0;
        }

        .re-multi-select-item:hover {
            background: rgba(59, 130, 246, 0.08);
        }

        .re-multi-select-item input {
            display: none;
        }

        .re-multi-select-box {
            width: 17px;
            height: 17px;
            flex-shrink: 0;
            border: 1.5px solid rgba(107, 114, 128, 0.35);
            border-radius: 4.5px;
            background: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background-color 0.1s ease, border-color 0.1s ease;
        }

        .re-multi-select-box svg {
            width: 11px;
            height: 11px;
            color: #ffffff;
            opacity: 0;
            transform: scale(0.5);
            transition: opacity 0.1s ease, transform 0.1s ease;
        }

        .re-multi-select-item.sel .re-multi-select-box {
            background: #3b82f6;
            border-color: #3b82f6;
        }

        .re-multi-select-item.sel .re-multi-select-box svg {
            opacity: 1;
            transform: scale(1);
        }

        .re-multi-select-item-text {
            font-size: 13px;
            color: #374151;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            min-width: 0;
        }

        .re-multi-select-foot {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 6px 8px 6px 14px;
            border-top: 1px solid rgba(107, 114, 128, 0.15);
        }

        .re-multi-select-count {
            font-size: 12px;
            color: #6b7280;
            margin-right: auto;
        }

        .re-multi-select-foot-btn {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            border: none;
            background: transparent;
            cursor: pointer;
            font-size: 12px;
            color: #6b7280;
            padding: 6px 9px;
            border-radius: 6px;
            transition: background-color 0.1s ease, color 0.1s ease;
            font-family: inherit;
        }

        .re-multi-select-foot-btn:hover {
            background: rgba(59, 130, 246, 0.08);
            color: #3b82f6;
        }

        .re-multi-select-foot-btn svg {
            width: 13px;
            height: 13px;
        }

        .re-select-editable-wrapper {
            position: relative;
            display: inline-flex;
            align-items: center;
        }

        .re-select-editable {
            flex: 1;
        }

        .re-select-dropdown {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: #fff;
            border: 1px solid rgba(107, 114, 128, 0.2);
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 1000;
            display: none;
            max-height: 200px;
            overflow-y: auto;
        }

        .re-select-dropdown.show {
            display: block;
        }

        .re-select-dropdown-item {
            padding: 8px 12px;
            cursor: pointer;
            font-size: 13px;
            color: #374151;
        }

        .re-select-dropdown-item:hover {
            background: rgba(59, 130, 246, 0.1);
        }

        .re-select-dropdown-item.selected {
            background: rgba(59, 130, 246, 0.15);
            color: #3b82f6;
        }

        .re-select-dropdown-item.custom {
            color: #6b7280;
        }

        .re-select-dropdown-item.custom::after {
            content: ' (自定义)';
            font-size: 11px;
            color: #9ca3af;
        }

        .re-select-dropdown-manage {
            padding: 8px 12px;
            border-top: 1px solid rgba(107, 114, 128, 0.15);
            cursor: pointer;
            font-size: 12px;
            color: #3b82f6;
            background: rgba(59, 130, 246, 0.05);
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .re-select-dropdown-manage:hover {
            background: rgba(59, 130, 246, 0.1);
        }

        .re-select-dropdown-manage svg {
            width: 14px;
            height: 14px;
        }

        /* ===== 多选「管理选项」弹窗（独立前缀，不与可编辑下拉的管理弹窗共用） ===== */
        .re-msmanage-modal,
        .re-select-manage-modal {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            z-index: 2147483650;
            display: none;
        }

        .re-msmanage-modal.show,
        .re-select-manage-modal.show {
            display: block;
        }

        .re-msmanage-content {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #ffffff;
            border-radius: 12px;
            width: 460px;
            max-width: calc(100vw - 32px);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
        }

        .re-msmanage-head {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 14px 16px;
            border-bottom: 1px solid rgba(107, 114, 128, 0.15);
        }

        .re-msmanage-title {
            font-size: 15px;
            font-weight: 600;
            color: #1f2937;
        }

        .re-msmanage-count {
            font-size: 12px;
            color: #6b7280;
            background: rgba(107, 114, 128, 0.1);
            padding: 2px 8px;
            border-radius: 99px;
        }

        .re-msmanage-close {
            margin-left: auto;
            width: 28px;
            height: 28px;
            border: none;
            border-radius: 6px;
            background: transparent;
            color: #9ca3af;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background-color 0.1s ease, color 0.1s ease;
        }

        .re-msmanage-close:hover {
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
        }

        .re-msmanage-close svg {
            width: 14px;
            height: 14px;
        }

        .re-msmanage-add {
            display: flex;
            gap: 8px;
            padding: 12px 16px 4px;
        }

        .re-msmanage-input {
            flex: 1;
            height: 36px;
            padding: 0 10px;
            border: 1px solid rgba(107, 114, 128, 0.25);
            border-radius: 8px;
            font-size: 13px;
            font-family: inherit;
            outline: none;
            transition: border-color 0.1s ease, box-shadow 0.1s ease;
        }

        .re-msmanage-input:focus {
            border-color: #3b82f6;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
        }

        .re-msmanage-addbtn {
            height: 36px;
            padding: 0 14px;
            border: none;
            border-radius: 8px;
            background: #3b82f6;
            color: #ffffff;
            font-size: 13px;
            font-weight: 600;
            font-family: inherit;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            transition: filter 0.1s ease;
        }

        .re-msmanage-addbtn:hover {
            filter: brightness(1.08);
        }

        .re-msmanage-addbtn svg {
            width: 13px;
            height: 13px;
        }

        .re-msmanage-hint {
            padding: 6px 16px 0;
            font-size: 11px;
            color: #9ca3af;
        }

        .re-msmanage-list {
            padding: 10px 12px;
            display: flex;
            flex-direction: column;
            gap: 6px;
            max-height: 300px;
            overflow-y: auto;
            min-height: 80px;
        }

        .re-msmanage-item {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 10px 10px 10px 8px;
            background: rgba(249, 250, 251, 0.9);
            border: 1px solid transparent;
            border-radius: 8px;
            cursor: grab;
            transition: background-color 0.12s ease, border-color 0.12s ease;
            font-size: 13px;
        }

        .re-msmanage-item.custom {
            background: rgba(59, 130, 246, 0.06);
        }

        .re-msmanage-item:hover {
            border-color: rgba(59, 130, 246, 0.35);
        }

        .re-msmanage-item.dragging {
            opacity: 0.45;
            border: 1px dashed #3b82f6;
        }

        .re-msmanage-item.drag-over {
            border: 1px solid #3b82f6;
            box-shadow: 0 -2px 0 0 #3b82f6;
        }

        .re-msmanage-grip {
            color: #9ca3af;
            display: flex;
            cursor: grab;
        }

        .re-msmanage-grip:active {
            cursor: grabbing;
        }

        .re-msmanage-grip svg {
            width: 12px;
            height: 14px;
        }

        .re-msmanage-num {
            width: 18px;
            height: 18px;
            border-radius: 5px;
            background: #ffffff;
            border: 1px solid rgba(107, 114, 128, 0.2);
            font-size: 10px;
            color: #6b7280;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
        }

        .re-msmanage-text {
            flex: 1;
            color: #374151;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .re-msmanage-tag {
            font-size: 10px;
            padding: 1px 7px;
            border-radius: 4px;
            flex-shrink: 0;
        }

        .re-msmanage-tag.def {
            background: rgba(245, 158, 11, 0.12);
            border: 1px solid rgba(245, 158, 11, 0.35);
            color: #b45309;
        }

        .re-msmanage-tag.cus {
            background: rgba(59, 130, 246, 0.1);
            color: #3b82f6;
        }

        .re-msmanage-lock {
            color: #9ca3af;
            display: flex;
            flex-shrink: 0;
        }

        .re-msmanage-lock svg {
            width: 13px;
            height: 13px;
        }

        .re-msmanage-del {
            width: 24px;
            height: 24px;
            flex-shrink: 0;
            border: none;
            border-radius: 5px;
            background: transparent;
            color: #9ca3af;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            transition: background-color 0.1s ease, color 0.1s ease, opacity 0.1s ease;
        }

        .re-msmanage-item:hover .re-msmanage-del {
            opacity: 1;
        }

        .re-msmanage-del:hover {
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
        }

        .re-msmanage-del svg {
            width: 12px;
            height: 12px;
        }

        .re-msmanage-foot {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 10px 16px;
            border-top: 1px solid rgba(107, 114, 128, 0.15);
            background: rgba(249, 250, 251, 0.6);
        }

        .re-msmanage-note {
            font-size: 11px;
            color: #9ca3af;
            margin-right: auto;
        }

        .re-msmanage-reset {
            height: 30px;
            padding: 0 12px;
            border: 1px solid rgba(107, 114, 128, 0.25);
            border-radius: 8px;
            background: #ffffff;
            color: #6b7280;
            font-size: 12px;
            font-family: inherit;
            cursor: pointer;
            transition: background-color 0.1s ease, border-color 0.1s ease, color 0.1s ease;
        }

        .re-msmanage-reset:hover {
            border-color: #ef4444;
            color: #ef4444;
            background: rgba(239, 68, 68, 0.06);
        }

        .re-select-manage-content {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #fff;
            border-radius: 12px;
            padding: 20px;
            min-width: 300px;
            max-width: 400px;
            max-height: 80vh;
            overflow-y: auto;
        }

        .re-select-manage-title {
            font-size: 15px;
            font-weight: 600;
            color: #1f2937;
            margin-bottom: 16px;
            padding-bottom: 12px;
            border-bottom: 1px solid rgba(107, 114, 128, 0.15);
        }

        .re-select-manage-list {
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-bottom: 16px;
        }

        .re-select-manage-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 10px 12px;
            background: rgba(249, 250, 251, 0.8);
            border-radius: 6px;
            font-size: 13px;
            cursor: grab;
        }

        .re-select-manage-item:active {
            cursor: grabbing;
        }

        .re-select-manage-item.dragging {
            opacity: 0.5;
            background: rgba(59, 130, 246, 0.15);
        }

        .re-select-manage-item.drag-over {
            border: 2px dashed #3b82f6;
        }

        .re-select-manage-item.custom {
            background: rgba(59, 130, 246, 0.08);
        }

        .re-select-manage-item-left {
            display: flex;
            align-items: center;
            gap: 8px;
            flex: 1;
        }

        .re-select-manage-drag-handle {
            color: #9ca3af;
            cursor: grab;
            display: flex;
            align-items: center;
        }

        .re-select-manage-drag-handle:active {
            cursor: grabbing;
        }

        .re-select-manage-drag-handle svg {
            width: 14px;
            height: 14px;
        }

        .re-select-manage-item-text {
            color: #374151;
        }

        .re-select-manage-item-delete {
            width: 20px;
            height: 20px;
            border: none;
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
            border-radius: 4px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
        }

        .re-select-manage-item-delete:hover {
            background: rgba(239, 68, 68, 0.2);
        }

        .re-select-manage-item-delete svg {
            width: 12px;
            height: 12px;
        }

        .re-select-manage-add {
            display: flex;
            gap: 8px;
            margin-top: 12px;
        }

        .re-select-manage-add input {
            flex: 1;
            padding: 8px 12px;
            border: 1px solid rgba(107, 114, 128, 0.2);
            border-radius: 6px;
            font-size: 13px;
        }

        .re-select-manage-add input:focus {
            outline: none;
            border-color: #3b82f6;
        }

        .re-select-manage-add-btn {
            padding: 8px 16px;
            background: #3b82f6;
            color: #fff;
            border: none;
            border-radius: 6px;
            font-size: 13px;
            cursor: pointer;
        }

        .re-select-manage-add-btn:hover {
            background: #2563eb;
        }

        .re-select-manage-footer {
            display: flex;
            justify-content: flex-end;
            margin-top: 16px;
            padding-top: 12px;
            border-top: 1px solid rgba(107, 114, 128, 0.15);
        }

        .re-select-manage-close {
            padding: 8px 20px;
            background: rgba(107, 114, 128, 0.1);
            color: #374151;
            border: none;
            border-radius: 6px;
            font-size: 13px;
            cursor: pointer;
        }

        .re-select-manage-close:hover {
            background: rgba(107, 114, 128, 0.2);
        }

        .re-switch {
            position: relative;
            display: inline-block;
            width: 40px;
            height: 22px;
            flex-shrink: 0;
        }

        .re-switch input {
            opacity: 0;
            width: 0;
            height: 0;
        }

        .re-switch-slider {
            position: absolute;
            cursor: pointer;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: rgba(107, 114, 128, 0.3);
            border-radius: 22px;
        }

        .re-switch-slider:before {
            position: absolute;
            content: "";
            height: 16px;
            width: 16px;
            left: 3px;
            bottom: 3px;
            background-color: white;
            border-radius: 50%;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }

        .re-switch input:checked + .re-switch-slider {
            background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);
        }

        .re-switch input:checked + .re-switch-slider:before {
            transform: translateX(18px);
        }

        .re-switch-content {
            display: none;
        }

        .re-switch-content.re-visible {
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }

        .re-card {
            background: rgba(255, 255, 255, 0.8);
            border-radius: 12px;
            padding: 16px;
            margin-bottom: 16px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
            border: 1px solid rgba(107, 114, 128, 0.15);
        }

        .re-card-title {
            font-size: 15px;
            font-weight: 600;
            color: #374151;
            margin-bottom: 14px;
            padding-bottom: 10px;
            border-bottom: 2px solid rgba(59, 130, 246, 0.3);
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .re-member-amount {
            font-size: 11px;
            font-weight: 400;
            color: #6b7280;
        }

        .re-card-title-text {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .re-refresh-icon {
            width: 16px;
            height: 16px;
            cursor: pointer;
            color: #6b7280;
        }

        .re-refresh-icon:hover {
            color: #3b82f6;
        }

        @keyframes re-spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }

        .re-tooltip {
            position: fixed;
            background: rgba(239, 68, 68, 0.95);
            color: #fff;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 12px;
            z-index: 2147483648;
            pointer-events: none;
            opacity: 0;
            transform: translateY(5px);
            max-width: 280px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .re-tooltip.re-tooltip-visible {
            opacity: 1;
            transform: translateY(0);
        }

        .re-tooltip::before {
            content: '';
            position: absolute;
            top: -6px;
            left: 20px;
            border-left: 6px solid transparent;
            border-right: 6px solid transparent;
            border-bottom: 6px solid rgba(239, 68, 68, 0.95);
        }

        .re-quick-actions {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 10px;
        }

        .re-action-btn {
            padding: 10px 16px;
            border: 1px solid rgba(59, 130, 246, 0.3);
            border-radius: 8px;
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(96, 165, 250, 0.05) 100%);
            color: #2563eb;
            font-size: 13px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }

        .re-btn-icon {
            width: 16px;
            height: 16px;
            flex-shrink: 0;
            stroke-linecap: round;
            stroke-linejoin: round;
        }

        .re-action-btn:hover {
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(96, 165, 250, 0.15) 100%);
            border-color: rgba(59, 130, 246, 0.5);
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
        }

        .re-action-btn.disabled {
            background: linear-gradient(135deg, rgba(156, 163, 175, 0.1) 0%, rgba(156, 163, 175, 0.05) 100%);
            border-color: rgba(156, 163, 175, 0.3);
            color: #9ca3af;
            cursor: not-allowed;
            opacity: 0.6;
        }

        .re-action-btn.disabled:hover {
            background: linear-gradient(135deg, rgba(156, 163, 175, 0.1) 0%, rgba(156, 163, 175, 0.05) 100%);
            border-color: rgba(156, 163, 175, 0.3);
            transform: none;
            box-shadow: none;
        }

        .re-action-btn.processing {
            position: relative;
            border: none;
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(96, 165, 250, 0.05) 100%);
        }

        .re-action-btn.processing::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            border-radius: 8px;
            padding: 1px;
            background: linear-gradient(90deg, #10b981, #34d399, #10b981);
            background-size: 200% 100%;
            -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask-composite: exclude;
        }

        .re-action-btn.completed {
            border: 1px solid #10b981 !important;
            background: linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(52, 211, 153, 0.1) 100%) !important;
            color: #059669 !important;
        }

        .re-action-btn.completed:hover {
            background: linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(52, 211, 153, 0.15) 100%) !important;
            border-color: #10b981 !important;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
        }

        .re-collapsible-header {
            cursor: pointer;
            display: flex;
            justify-content: space-between;
            align-items: center;
            user-select: none;
        }

        .re-title-actions {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .re-edit-icon {
            width: 14px;
            height: 14px;
            color: #6b7280;
            cursor: pointer;
        }

        .re-edit-icon:hover {
            color: #2563eb;
        }

        .re-collapse-icon {
            width: 16px;
            height: 16px;
            color: #6b7280;
        }

        .re-collapsible-header.collapsed .re-collapse-icon {
            transform: rotate(-90deg);
        }

        .re-contact-info {
            margin-top: 12px;
            padding: 10px 12px;
            background: var(--re-comp-bg, rgba(255, 255, 255, 0.8));
            border-radius: 10px;
            border: 1px solid rgba(107, 114, 128, 0.15);
            display: flex;
            flex-direction: column;
            align-items: stretch;
            gap: 6px;
            overflow: hidden;
            max-height: 200px;
        }

        .re-contact-info.re-hidden,
        .re-risk-preview.re-hidden,
        .re-workflow-bar.re-workflow-hidden {
            opacity: 0;
            max-height: 0;
            margin-top: 0;
            padding-top: 0;
            padding-bottom: 0;
            border: none;
        }

        .re-contact-row {
            display: flex;
            align-items: baseline;
            flex-wrap: wrap;
            gap: 18px;
            min-width: 0;
        }

        .re-contact-row-phone {
            gap: 4px;
        }

        .re-contact-item {
            display: inline-flex;
            align-items: baseline;
            gap: 4px;
            min-width: 0;
        }

        .re-contact-label {
            font-size: 11px;
            color: #6b7280;
            white-space: nowrap;
        }

        .re-contact-value {
            font-size: 13px;
            font-weight: 500;
            color: #374151;
            min-width: 0;
            overflow-wrap: anywhere;
        }

        .re-phone-duration {
            font-size: 12px;
            color: #3b82f6;
            margin-left: 2px;
            font-weight: 500;
            white-space: nowrap;
        }

        .re-contact-actions {
            display: flex;
            flex-direction: row;
            justify-content: flex-start;
            align-items: center;
            gap: 8px;
            width: 100%;
            margin-top: 2px;
        }

        .re-contact-btn {
            padding: 4px 14px;
            font-size: 11px;
            border: 1px solid rgba(107, 114, 128, 0.3);
            border-radius: 4px;
            background: rgba(255, 255, 255, 0.9);
            color: #4b5563;
            cursor: pointer;
        }

        .re-contact-btn:hover {
            background: rgba(59, 130, 246, 0.1);
            border-color: #3b82f6;
            color: #3b82f6;
        }

        .re-contact-btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        /* 审单客服：工作流下方的可复制字段（V8.1.9） */
        .re-audit-staff-copy {
            display: flex;
            align-items: center;
            gap: 6px;
            margin-top: 8px;
            padding: 9px 12px;
            background: var(--re-comp-bg, rgba(255, 255, 255, 0.8));
            border: 1px solid rgba(107, 114, 128, 0.15);
            border-radius: 10px;
            cursor: pointer;
            user-select: none;
            min-width: 0;
            transition: border-color .15s, background .15s, transform .15s, box-shadow .15s;
        }

        .re-audit-staff-copy:hover {
            border-color: var(--re-switch-on-1, #3b82f6);
            background: var(--re-accent-05, rgba(59, 130, 246, 0.05));
        }

        .re-audit-staff-copy:active {
            transform: scale(0.995);
        }

        .re-audit-staff-copy:focus-visible {
            outline: none;
            border-color: var(--re-switch-on-1, #3b82f6);
            box-shadow: 0 0 0 3px var(--re-focus-ring, rgba(59, 130, 246, 0.1));
        }

        .re-audit-staff-label {
            font-size: 12px;
            font-weight: 600;
            color: #6b7280;
            white-space: nowrap;
            flex-shrink: 0;
        }

        .re-audit-staff-bracket {
            font-size: 13px;
            font-weight: 600;
            color: #374151;
            min-width: 0;
            overflow-wrap: anywhere;
        }

        /* 降低幅度：审单客服下方的独立模块（V8.1.13） */
        .re-reduction-card {
            display: block;
            margin-top: 8px;
            padding: 9px 12px;
            background: var(--re-comp-bg, rgba(255, 255, 255, 0.8));
            border: 1px solid rgba(107, 114, 128, 0.15);
            border-radius: 10px;
            min-width: 0;
            white-space: pre-line;
        }

        #re-system-panel.re-no-comp-bg .re-audit-staff-copy,
        #re-system-panel.re-no-comp-bg .re-reduction-card {
            background: transparent !important;
        }

        .re-contact-value.re-phone-alert {
            color: #dc2626;
            font-weight: 700;
        }

        .re-iframe-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.5);
            display: none;
            z-index: 2147483647;
            margin: 0;
            padding: 0;
        }

        .re-iframe-modal.show {
            display: block !important;
        }

        .re-iframe-modal-content {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #fff;
            border-radius: 12px;
            width: 65%;
            height: 70%;
            min-width: 800px;
            min-height: 500px;
            max-width: 95vw;
            max-height: 95vh;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            overflow: hidden;
        }

        .re-iframe-modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 16px;
            border-bottom: 1px solid rgba(107, 114, 128, 0.15);
            background: #fafafa;
            height: 41px;
            box-sizing: border-box;
        }

        .re-iframe-modal-title {
            font-size: 14px;
            font-weight: 600;
            color: #374151;
        }

        .re-iframe-modal-close {
            width: 28px;
            height: 28px;
            border: none;
            background: transparent;
            color: #6b7280;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 4px;
        }

        .re-iframe-modal-close:hover {
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
        }

        .re-iframe-modal-close svg {
            width: 16px;
            height: 16px;
        }

        .re-iframe-modal-body {
            width: 100%;
            height: calc(100% - 41px);
        }

        .re-iframe-modal-body iframe {
            width: 100%;
            height: 100%;
            border: none;
        }

        .re-risk-preview {
            margin-top: 12px;
            padding: 12px;
            background: var(--re-comp-bg, rgba(255, 255, 255, 0.8));
            border-radius: 10px;
            border: 1px solid rgba(107, 114, 128, 0.15);
            overflow: hidden;
            max-height: 300px;
        }

        /* ===== 工作流预览（蛇形节点链）===== */
        .re-workflow-bar {
            margin-top: 12px;
            padding: 10px 12px;
            background: var(--re-comp-bg, rgba(255, 255, 255, 0.8));
            border-radius: 10px;
            border: 1px solid rgba(107, 114, 128, 0.15);
            overflow: hidden;
            max-height: 200px;
            transition: opacity 0.25s ease, max-height 0.25s ease, margin 0.25s ease, padding 0.25s ease;
        }

        .re-workflow-title {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            font-size: 12px;
            font-weight: 600;
            color: #6b7280;
            margin-bottom: 8px;
            padding-bottom: 6px;
            border-bottom: 1px solid rgba(107, 114, 128, 0.12);
        }

        .re-workflow-title-text {
            display: inline-flex;
            align-items: baseline;
            min-width: 0;
        }

        .re-workflow-bar.re-section-collapsed .re-workflow-title {
            margin-bottom: 0;
            padding-bottom: 0;
            border-bottom: none;
        }

        .re-workflow-bar.re-section-collapsed .re-workflow-nodes {
            display: none;
        }

        /* 预览态提示：处理进行中自动隐藏 */
        .re-workflow-hint {
            font-size: 10px;
            font-weight: 400;
            color: #9ca3af;
            margin-left: 4px;
        }

        /* 蛇形容器：各行纵向排列 */
        .re-workflow-nodes {
            display: flex;
            flex-direction: column;
            align-items: center;
        }

        .re-wf-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
        }

        /* 奇数行反向：蛇从右往左爬 */
        .re-wf-row-reverse {
            flex-direction: row-reverse;
        }

        /* 行间转折竖线 */
        .re-wf-corner {
            position: relative;
            width: 100%;
            height: 14px;
            flex-shrink: 0;
        }

        .re-wf-corner::before {
            content: '';
            position: absolute;
            top: -4px;
            height: 22px;
            width: 2px;
            border-radius: 2px;
            background: #d1d5db;
        }

        .re-wf-corner-right::before { right: 32px; }
        .re-wf-corner-left::before { left: 32px; }

        .re-wf-corner.lit::before { background: #3b82f6; }

        .re-workflow-node {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 600;
            padding: 3px 9px;
            border-radius: 999px;
            white-space: nowrap;
            line-height: 1.4;
            flex-shrink: 0;
        }

        /* 未执行：浅灰空心 */
        .re-workflow-node.pending {
            background: #f3f4f6;
            color: #9ca3af;
            border: 1px dashed #d1d5db;
        }

        /* 进行中：天蓝呼吸 */
        .re-workflow-node.running {
            background: #dbeafe;
            color: #1d4ed8;
            border: 1px solid #93c5fd;
            animation: re-workflow-breath 1.2s ease-in-out infinite;
        }

        /* 成功：天蓝实底 */
        .re-workflow-node.done {
            background: #3b82f6;
            color: #fff;
            border: 1px solid #3b82f6;
        }

        /* 失败：灰黑实底 */
        .re-workflow-node.failed {
            background: #1f2937;
            color: #f9fafb;
            border: 1px solid #111827;
        }

        /* 跳过：浅灰实底 */
        .re-workflow-node.skipped {
            background: #e5e7eb;
            color: #6b7280;
            border: 1px solid #d1d5db;
        }

        /* 行内连线：自适应填满两侧节点之间的整个间隙 */
        .re-workflow-link {
            flex: 1;
            min-width: 10px;
            height: 2px;
            background: #d1d5db;
            border-radius: 2px;
        }

        .re-workflow-link.lit {
            background: #3b82f6;
        }

        @keyframes re-workflow-breath {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.55; }
        }

        .re-risk-preview-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;
            padding-bottom: 8px;
            border-bottom: 1px solid rgba(107, 114, 128, 0.15);
        }

        .re-risk-preview-actions {
            display: flex;
            align-items: center;
            gap: 6px;
            flex-shrink: 0;
        }

        .re-section-toggle {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 20px;
            height: 20px;
            padding: 0;
            border: 0;
            border-radius: 4px;
            background: transparent;
            color: #9ca3af;
            cursor: pointer;
            flex-shrink: 0;
            transition: background .15s, color .15s;
        }

        .re-section-toggle:hover {
            background: var(--re-accent-10, rgba(59, 130, 246, 0.08));
            color: var(--re-switch-on-1, #3b82f6);
        }

        .re-section-chevron {
            width: 14px;
            height: 14px;
            transition: transform .18s;
        }

        .re-section-toggle[aria-expanded="true"] .re-section-chevron {
            transform: rotate(180deg);
        }

        .re-risk-preview.re-section-collapsed .re-risk-preview-header {
            margin-bottom: 0;
            padding-bottom: 0;
            border-bottom: none;
        }

        .re-risk-preview.re-section-collapsed .re-risk-preview-content {
            display: none;
        }

        .re-risk-preview-title {
            font-size: 12px;
            font-weight: 600;
            color: #6b7280;
        }

        .re-risk-copy-icon {
            width: 16px;
            height: 16px;
            color: #9ca3af;
            cursor: pointer;
            flex-shrink: 0;
        }

        .re-risk-copy-icon:hover {
            color: #3b82f6;
            transform: scale(1.1);
        }

        .re-risk-copy-icon:active {
            transform: scale(0.95);
        }

        .re-risk-preview-content {
            font-size: 12px;
            color: #4b5563;
            line-height: 1.6;
            max-height: calc(1.6em * 3);
            overflow: hidden;
            word-break: break-all;
            cursor: default;
            position: relative;
        }

        .re-risk-preview-content.has-more::after {
            content: '...';
            position: absolute;
            bottom: 0;
            right: 0;
            padding-left: 20px;
            background: linear-gradient(to right, transparent, rgba(255, 255, 255, 0.9) 30%);
        }

        .re-risk-preview-content.clickable {
            cursor: pointer;
        }

        .re-risk-preview-content.clickable:hover {
            color: #3b82f6;
        }

        .re-risk-reduction {
            font-size: 13px;
            font-weight: 600;
            color: #374151;
            line-height: 1.5;
            white-space: pre-line; /* 支持主行+拓展行两行展示 */
        }

        .re-risk-reduction.increase {
            color: #ef4444;
        }

        .re-risk-reduction.decrease {
            color: #22c55e;
        }

        .re-data-section {
            display: flex;
            gap: 16px;
            background: var(--re-comp-bg, rgba(255, 255, 255, 0.8));
            border-radius: 12px;
            padding: 16px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
            border: 1px solid rgba(107, 114, 128, 0.15);
        }

        .re-data-section-3 .re-data-col {
            flex: 1;
            min-width: 0;
            border-right: 1px solid rgba(107, 114, 128, 0.15);
            padding-right: 16px;
        }

        .re-data-section-3 .re-data-col:first-child {
            flex: 0.8;
        }

        .re-data-section-3 .re-data-col:nth-child(2) {
            flex: 0.8;
        }

        .re-data-section-3 .re-data-col:last-child {
            flex: 1.4;
            border-right: none;
            padding-right: 0;
        }

        .re-data-section-3 .re-data-col:not(:first-child) {
            padding-left: 16px;
        }

        .re-data-left,
        .re-data-right {
            flex: 1;
            min-width: 0;
        }

        .re-data-left {
            border-right: 1px solid rgba(107, 114, 128, 0.15);
            padding-right: 16px;
        }

        .re-data-right {
            padding-left: 16px;
        }

        .re-data-form {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        .re-data-form-row {
            display: flex;
            gap: 12px;
            min-width: 0;
        }

        .re-data-form-row .re-data-form-inline {
            flex: 1;
            min-width: 0;
        }

        .re-data-form-full {
            flex: 1;
            width: 100%;
        }

        .re-data-form-full .re-input {
            flex: 1;
        }

        .re-data-form-item {
            display: flex;
            flex-direction: column;
            gap: 6px;
        }

        .re-data-form-inline {
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .re-data-form-inline .re-form-label {
            font-size: 13px;
            color: #6b7280;
            white-space: nowrap;
        }

        .re-data-form-inline .re-input,
        .re-data-form-inline .re-select {
            flex: 1;
            min-width: 0;
        }

        /* 两条报价行视觉上都呈四列：价格标签 / 价格输入 / 结果标签 / 结果下拉。
           拓展行本身即四列 grid；审核行改为「两个等宽半区，各含标签+控件」，
           这样内层包装保留真实盒子，价格建议弹层的定位父级不会失效。 */
        .re-expand-result-row {
            grid-template-columns: 4em minmax(0, 1fr) 4em minmax(0, 1fr);
            align-items: center;
            gap: 10px;
            min-width: 0;
            font-size: 13px;
        }

        #re-audit-row {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: center;
            gap: 10px;
            min-width: 0;
            font-size: 13px;
        }

        #re-audit-row > .re-data-form-inline {
            display: grid;
            grid-template-columns: 4em minmax(0, 1fr);
            align-items: center;
            gap: 10px;
            min-width: 0;
        }

        #re-audit-row .re-input,
        #re-audit-row .re-select,
        .re-expand-result-row .re-input,
        .re-expand-result-row .re-select {
            box-sizing: border-box;
            width: 100%;
            min-width: 0;
        }

        /* 审核价格 / 拓展价格 / 特殊备注：复用缺口描边输入框 */
        #re-audit-row > .re-data-form-inline.re-notch-inline {
            display: block;
        }

        .re-data-form-inline.re-notch-inline > .re-notch,
        .re-expand-result-row > .re-notch-cell > .re-notch {
            width: 100%;
            min-width: 0;
        }

        .re-expand-result-row > .re-notch-cell {
            grid-column: 1 / 3;
            min-width: 0;
        }

        .re-data-form-inline.re-notch-inline > .re-notch > .re-form-label,
        .re-expand-result-row > .re-notch-cell > .re-notch > .re-form-label {
            font-size: 11px;
            font-weight: 500;
        }

        .re-rent-expand-select {
            display: none;
        }

        .re-rent-expand-select.re-visible {
            display: block;
        }

        .re-expand-result-row {
            display: none;
        }

        .re-expand-result-row.re-visible {
            display: grid;
        }

        .re-preview-box {
            margin-top: 12px;
            padding: 12px;
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(96, 165, 250, 0.05) 100%);
            border: 1px solid rgba(59, 130, 246, 0.2);
            border-radius: 8px;
            cursor: pointer;
        }

        .re-preview-box:hover {
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.12) 0%, rgba(96, 165, 250, 0.08) 100%);
            border-color: rgba(59, 130, 246, 0.35);
        }

        .re-preview-box.empty {
            cursor: not-allowed;
            opacity: 0.7;
        }

        .re-preview-box.empty:hover {
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(96, 165, 250, 0.05) 100%);
            border-color: rgba(59, 130, 246, 0.2);
        }

        .re-preview-content {
            font-size: 13px;
            color: #374151;
            line-height: 1.6;
        }

        .re-preview-expand {
            display: inline;
            color: #2563eb;
            margin-left: 8px;
        }

        .re-preview-placeholder {
            color: #9ca3af;
            font-style: italic;
        }

        .re-data-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 0;
            border-bottom: 1px solid rgba(107, 114, 128, 0.08);
        }

        .re-data-row:last-child {
            border-bottom: none;
        }

        .re-data-label {
            font-size: 13px;
            color: #6b7280;
        }

        .re-data-value {
            font-size: 13px;
            font-weight: 500;
            color: #374151;
        }

        .re-data-value.re-highlight {
            font-weight: 700;
            color: #1d4ed8;
            background: rgba(59, 130, 246, 0.15);
            padding: 2px 6px;
            border-radius: 4px;
        }

        .re-value-success {
            color: #10b981;
        }

        .re-value-warning {
            color: #f59e0b;
        }

        .re-value-danger {
            color: #ef4444;
        }

        .re-clickable {
            cursor: pointer;
            text-decoration: underline;
            text-decoration-style: dotted;
        }

        .re-clickable:hover {
            opacity: 0.8;
        }

        .re-value-info {
            color: #3b82f6;
        }

        .re-value-primary {
            color: #2563eb;
            font-weight: 600;
        }

        .re-value-remark {
            color: #6b7280;
            cursor: default;
            word-break: break-all;
        }

        .re-value-remark.re-remark-truncated {
            cursor: pointer;
        }

        .re-value-remark.re-remark-truncated:hover {
            color: #2563eb;
        }

        .re-price-suggest {
            position: fixed;
            top: 0;
            left: 0;
            z-index: 2147483647;
            display: none;
            flex-direction: column;
            min-width: 160px;
            padding: 6px 0;
            background: #fff;
            border: 1px solid rgba(107, 114, 128, 0.15);
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            margin-top: 0;
        }

        .re-price-suggest.re-suggest-visible {
            display: flex;
        }

        .re-price-suggest-item {
            padding: 10px 16px;
            font-size: 14px;
            color: #374151;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
        }

        .re-price-suggest-item:hover {
            background: rgba(59, 130, 246, 0.08);
            color: #2563eb;
        }

        .re-price-suggest-item:first-child {
            border-radius: 8px 8px 0 0;
        }

        .re-price-suggest-item:last-child {
            border-radius: 0 0 8px 8px;
        }

        .re-price-suggest-label {
            color: #9ca3af;
            font-size: 12px;
        }

        .re-price-suggest-item:hover .re-price-suggest-label {
            color: #60a5fa;
        }

        .re-price-diff {
            font-size: 12px;
            margin-left: 6px;
            font-weight: 500;
        }

        .re-price-diff-high {
            color: #ef4444;
        }

        .re-price-diff-low {
            color: #10b981;
        }

        .re-price-wrapper {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 4px;
        }

        .re-phone-cost-input,
        .re-guide-price-input {
            border: none !important;
            background: transparent !important;
            padding: 2px 4px !important;
            box-shadow: none !important;
        }

        .re-info-card {
            margin-bottom: 12px;
        }

        .re-info-card.re-card-collapsed {
            padding-bottom: 10px;
        }

        .re-info-title {
            font-size: 13px;
            font-weight: 600;
            color: #374151;
            margin-bottom: 10px;
        }

        .re-collapsible-header.collapsed {
            margin-bottom: 0;
        }

        .re-info-list {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        .re-info-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 0;
            border-bottom: 1px solid rgba(107, 114, 128, 0.1);
        }

        .re-info-item:last-child {
            border-bottom: none;
        }

        .re-info-label {
            font-size: 12px;
            color: #6b7280;
        }

        .re-info-value {
            font-size: 12px;
            font-weight: 500;
            color: #374151;
        }

        .re-modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 2147483648;
            opacity: 0;
            visibility: hidden;
        }

        .re-modal-overlay.re-modal-visible {
            opacity: 1;
            visibility: visible;
        }

        .re-modal {
            background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
            border-radius: 16px;
            padding: 24px;
            max-width: 400px;
            width: 90%;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            transform: scale(0.9);
        }

        .re-modal-overlay.re-modal-visible .re-modal {
            transform: scale(1);
        }

        .re-modal-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 16px;
            padding-bottom: 12px;
            border-bottom: 1px solid rgba(107, 114, 128, 0.15);
        }

        .re-modal-title {
            font-size: 16px;
            font-weight: 600;
            color: #374151;
        }

        .re-modal-close {
            width: 28px;
            height: 28px;
            border: none;
            background: rgba(107, 114, 128, 0.1);
            border-radius: 6px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .re-modal-close:hover {
            background: rgba(107, 114, 128, 0.2);
        }

        .re-modal-close svg {
            width: 16px;
            height: 16px;
            stroke: #6b7280;
        }

        .re-modal-content {
            font-size: 14px;
            color: #4b5563;
            line-height: 1.6;
        }

        .re-modal-body {
            padding: 16px;
        }

        .re-modal-edit {
            max-width: 500px;
        }

        .re-modal-confirm {
            max-width: 360px;
        }

        #re-confirm-content {
            text-align: center;
            padding: 20px 0;
            font-size: 14px;
            color: #374151;
        }

        .re-modal-footer {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            padding-top: 16px;
            margin-top: 16px;
            border-top: 1px solid rgba(107, 114, 128, 0.15);
        }

        .re-btn {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 8px 16px;
            border-radius: 6px;
            font-size: 13px;
            font-weight: 500;
            cursor: pointer;
            border: 1px solid transparent;
        }

        .re-btn-primary {
            background: #2563eb;
            color: white;
            border-color: #2563eb;
        }

        .re-btn-primary:hover {
            background: #1d4ed8;
        }

        .re-btn-default {
            background: rgba(255, 255, 255, 0.9);
            color: #374151;
            border-color: rgba(107, 114, 128, 0.25);
        }

        .re-btn-default:hover {
            background: white;
            border-color: rgba(107, 114, 128, 0.35);
        }

        .re-btn-icon-small {
            width: 14px;
            height: 14px;
        }

        .re-modal-model-orders {
            max-width: 980px;
            max-height: 80vh;
        }

        .re-repeat-modal-content {
            display: flex;
            gap: 16px;
            align-items: stretch;
        }

        .re-repeat-modal-content .re-model-orders-list {
            flex: 1;
            min-width: 0;
        }

        .re-model-orders-list {
            max-height: 56vh;
            overflow-y: auto;
        }

        .re-bill-panel {
            flex-shrink: 0;
            width: 320px;
            display: flex;
            flex-direction: column;
            border: 1px solid rgba(107, 114, 128, 0.15);
            border-radius: 8px;
            background: rgba(107, 114, 128, 0.03);
            overflow: hidden;
        }

        .re-bill-panel-title {
            padding: 10px 12px;
            font-size: 13px;
            font-weight: 600;
            color: #374151;
            border-bottom: 1px solid rgba(107, 114, 128, 0.15);
            background: rgba(107, 114, 128, 0.06);
        }

        .re-bill-panel-body {
            flex: 1;
            overflow-y: auto;
            max-height: 50vh;
            padding: 10px 12px;
            font-size: 11px;
            color: #6b7280;
            line-height: 1.7;
        }

        .re-bill-panel-empty {
            text-align: center;
            color: #9ca3af;
            padding: 40px 12px;
            font-size: 12px;
            line-height: 2;
        }

        .re-bill-order-no {
            font-size: 12px;
            font-weight: 600;
            color: #1f2937;
            margin-bottom: 6px;
            word-break: break-all;
        }

        .re-bill-item {
            padding: 6px 0;
            border-bottom: 1px dashed rgba(107, 114, 128, 0.15);
            word-break: break-all;
        }

        .re-bill-item:last-of-type {
            border-bottom: none;
        }

        .re-bill-item-head {
            display: flex;
            align-items: center;
            gap: 6px;
            margin-bottom: 2px;
        }

        .re-bill-line {
            padding: 1px 0;
        }

        .re-bill-jump {
            margin-top: 10px;
            text-align: center;
            color: #2563eb;
            cursor: pointer;
            text-decoration: underline;
            font-size: 12px;
        }

        .re-bill-jump:hover {
            color: #1d4ed8;
        }

        .re-same-model-badge {
            display: inline-block;
            background: #dc2626;
            color: #fff;
            font-size: 12px;
            font-weight: 600;
            padding: 2px 8px;
            border-radius: 4px;
            margin-left: 8px;
            vertical-align: middle;
        }

        .re-serial-clickable,
        .re-bill-overdue-click {
            cursor: pointer;
            text-decoration: underline;
            text-underline-offset: 2px;
        }

        .re-serial-clickable:hover,
        .re-bill-overdue-click:hover {
            opacity: 0.75;
        }

        .re-bill-period {
            color: #374151;
            font-weight: 600;
        }

        .re-bill-warn {
            color: #dc2626;
            font-weight: 600;
        }

        .re-bill-paid {
            color: #059669;
            font-weight: 600;
        }

        .re-bill-loading {
            text-align: center;
            color: #9ca3af;
            padding: 30px 0;
            font-size: 12px;
        }

        .re-model-order-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px;
            background: rgba(107, 114, 128, 0.03);
            border-radius: 8px;
            margin-bottom: 8px;
            border: 1px solid rgba(107, 114, 128, 0.1);
        }

        .re-model-order-item:hover {
            background: rgba(107, 114, 128, 0.06);
            border-color: rgba(107, 114, 128, 0.15);
        }

        .re-model-order-item:last-child {
            margin-bottom: 0;
        }

        .re-model-order-info {
            flex: 1;
            min-width: 0;
        }

        .re-model-order-name {
            font-size: 14px;
            font-weight: 600;
            color: #1f2937;
            margin-bottom: 4px;
        }

        .re-model-order-detail {
            font-size: 12px;
            color: #6b7280;
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }

        .re-model-order-detail span {
            display: flex;
            align-items: center;
            gap: 4px;
        }

        .re-model-order-date {
            font-size: 11px;
            color: #9ca3af;
            text-align: right;
            flex-shrink: 0;
        }

        .re-model-order-empty {
            text-align: center;
            padding: 40px 20px;
            color: #9ca3af;
        }

        .re-modal-day-edit {
            max-width: 360px;
        }

        .re-day-edit-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 0;
            border-bottom: 1px solid rgba(107, 114, 128, 0.1);
        }

        .re-day-edit-info:last-of-type {
            margin-bottom: 16px;
        }

        .re-day-edit-info span {
            color: #6b7280;
            font-size: 13px;
        }

        .re-day-edit-info strong {
            color: #1f2937;
            font-size: 14px;
        }

        .re-day-edit-row {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 12px;
        }

        .re-day-edit-row label {
            font-size: 13px;
            color: #374151;
            flex-shrink: 0;
        }

        .re-day-edit-checkbox input[type="checkbox"] {
            width: 16px;
            height: 16px;
            cursor: pointer;
        }

        .re-day-edit-checkbox span {
            font-size: 13px;
            color: #374151;
        }

        .re-day-edit-input {
            flex: 1;
            padding: 8px 12px;
            border: 1px solid rgba(107, 114, 128, 0.25);
            border-radius: 6px;
            font-size: 13px;
            outline: none;
        }

        .re-day-edit-input:focus {
            border-color: #3b82f6;
        }

        .re-modal-order-detail {
            max-width: 500px;
        }

        .re-order-detail-content {
            font-size: 13px;
            line-height: 1.8;
            color: #374151;
            white-space: pre-wrap;
            word-break: break-all;
        }

        .re-model-order-item {
            cursor: pointer;
        }

        .re-model-order-item:hover .re-model-order-name {
            color: #2563eb;
        }

        .re-action-buttons {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 8px;
            padding-top: 12px;
            margin-top: 12px;
            border-top: 1px solid rgba(107, 114, 128, 0.15);
        }

        .re-action-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            padding: 10px 12px;
            border: 1px solid rgba(107, 114, 128, 0.25);
            border-radius: 8px;
            font-size: 12px;
            font-weight: 500;
            cursor: pointer;
            white-space: nowrap;
            background: var(--re-comp-bg, rgba(255, 255, 255, 0.7));
            color: #4b5563;
        }

        .re-action-btn:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
            background: linear-gradient(rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2)), var(--re-comp-bg, rgba(255, 255, 255, 0.7));
            border-color: rgba(107, 114, 128, 0.35);
        }

        .re-action-btn:active {
            transform: translateY(0);
        }

        /* 分裂按钮：主操作「自动处理」+ 下拉选项（客服分配/客服备注/风控备注） */
        .re-split {
            position: relative;
            display: flex;
            align-items: stretch;
            grid-column: 1 / -1;
            min-width: 0;
            transition: transform .15s, box-shadow .15s;
        }

        .re-split:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
        }

        .re-split .re-action-btn:hover {
            transform: none;
            box-shadow: none;
        }

        .re-split .re-split-main {
            flex: 1;
            min-width: 0;
            border-top-right-radius: 0;
            border-bottom-right-radius: 0;
        }

        .re-split .re-split-toggle {
            flex: 0 0 36px;
            width: 36px;
            padding: 0;
            border-top-left-radius: 0;
            border-bottom-left-radius: 0;
            border-left: 1px solid rgba(107, 114, 128, 0.18);
        }

        .re-split .re-split-toggle .re-split-chevron {
            width: 14px;
            height: 14px;
            transition: transform .18s;
        }

        .re-split .re-split-toggle[aria-expanded="true"] .re-split-chevron {
            transform: rotate(180deg);
        }

        .re-split .re-split-toggle:disabled {
            opacity: .5;
            cursor: not-allowed;
        }

        .re-split .re-split-main.processing::before {
            border-radius: 8px 0 0 8px;
        }

        .re-split .re-split-main.completed {
            border-top-right-radius: 0;
            border-bottom-right-radius: 0;
        }

        .re-split-menu {
            position: absolute;
            top: calc(100% + 6px);
            left: 0;
            right: 0;
            z-index: 50;
            padding: 6px;
            border: 1px solid rgba(107, 114, 128, 0.2);
            border-radius: 10px;
            background: #fff;
            box-shadow: 0 8px 24px rgba(15, 23, 42, 0.16);
        }

        .re-split-menu[hidden] {
            display: none;
        }

        .re-split-item {
            display: flex;
            align-items: center;
            gap: 8px;
            width: 100%;
            padding: 8px 10px;
            border: 0;
            border-radius: 7px;
            background: transparent;
            color: #374151;
            font-size: 12px;
            font-weight: 500;
            text-align: left;
            white-space: nowrap;
            cursor: pointer;
            transition: background .15s, color .15s;
        }

        .re-split-item .re-btn-icon {
            width: 14px;
            height: 14px;
            stroke: #6b7280;
        }

        .re-split-item:hover {
            background: var(--re-accent-10, rgba(59, 130, 246, 0.08));
            color: var(--re-accent-dark, #1d4ed8);
        }

        .re-split-item:hover .re-btn-icon {
            stroke: var(--re-accent-dark, #2563eb);
        }

        .re-btn-icon {
            width: 14px;
            height: 14px;
            flex-shrink: 0;
            stroke: #6b7280;
        }

        .re-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.3);
            z-index: 2147483646;
            backdrop-filter: blur(2px);
        }

        #re-system-panel.re-low-perf::before,
        #re-system-panel.re-low-perf::after {
            display: none;
        }

        #re-system-panel.re-low-perf .re-column {
            backdrop-filter: none;
            background: rgba(255, 255, 255, 0.92);
        }

        #re-system-panel.re-low-perf .re-overlay,
        #re-system-panel.re-low-perf .re-modal-overlay {
            backdrop-filter: none;
            background: rgba(0, 0, 0, 0.5);
        }

        #re-system-panel.re-low-perf .re-panel-content {
            background: rgba(248, 250, 252, 0.95);
        }

        /* 无锁模式：主面板边缘蓝光呼吸
           性能注：box-shadow 动画无法 GPU 合成，会逐帧重绘整个大面板导致整机卡顿；
           故将光圈移到 ::after（无锁期间重定义，退出后恢复原装饰渐变），仅动画 opacity（纯合成器，零重绘） */
        #re-system-panel.re-no-lock-mode::after {
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: none;
            border-radius: 16px;
            box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.55), 0 0 25px 4px rgba(59, 130, 246, 0.4);
            animation: re-no-lock-glow 2s ease-in-out infinite;
            will-change: opacity;
        }

        @keyframes re-no-lock-glow {
            0%, 100% { opacity: 0.45; }
            50% { opacity: 1; }
        }

        /* 低性能模式：关闭蓝光动画（保留静态光圈） */
        #re-system-panel.re-low-perf.re-no-lock-mode::after {
            animation: none;
        }

        /* 无锁模式按钮激活态 */
        .re-action-btn.re-no-lock-btn-active {
            border-color: #3b82f6;
            background: rgba(59, 130, 246, 0.10);
            color: #1d4ed8;
        }

        /* 无锁模式：两项流水输入使用浅蓝色呼吸光晕。 */
        #re-system-panel.re-no-lock-mode #re-huabei-status,
        #re-system-panel.re-no-lock-mode #re-wechat-fenfu {
            border-color: #60a5fa;
            box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.14), 0 0 8px rgba(96, 165, 250, 0.20);
            animation: re-no-lock-input-glow 2s ease-in-out infinite;
        }

        @keyframes re-no-lock-input-glow {
            0%, 100% {
                border-color: #93c5fd;
                box-shadow: 0 0 0 2px rgba(147, 197, 253, 0.12), 0 0 6px rgba(96, 165, 250, 0.16);
            }
            50% {
                border-color: #3b82f6;
                box-shadow: 0 0 0 4px rgba(96, 165, 250, 0.28), 0 0 14px rgba(96, 165, 250, 0.32);
            }
        }

        #re-system-panel.re-low-perf.re-no-lock-mode #re-huabei-status,
        #re-system-panel.re-low-perf.re-no-lock-mode #re-wechat-fenfu {
            animation: none;
        }

        /* ===== 外观扩展（V6.1.0）===== */
        /* 开关激活色：由设置里的取色器控制（默认蓝 #3b82f6），JS 写入 --re-switch-on-1/2 渐变变量 */
        .re-switch input:checked + .re-switch-slider {
            background: linear-gradient(135deg, var(--re-switch-on-1, #3b82f6) 0%, var(--re-switch-on-2, #60a5fa) 100%);
        }

        /* 磨砂模式关闭：三栏列背景全透明、去模糊，壁纸清晰透出（标题栏配色不受影响） */
        #re-system-panel.re-glass-off .re-column {
            background: transparent;
            backdrop-filter: none;
            -webkit-backdrop-filter: none;
        }

        /* 交互组件白底关闭：透明化但保留边框轮廓（输入框/下拉/多选头/全部六类背景板/历史搜索框/月份标题） */
        #re-system-panel.re-no-comp-bg .re-input,
        #re-system-panel.re-no-comp-bg .re-select,
        #re-system-panel.re-no-comp-bg .re-multi-select-header,
        #re-system-panel.re-no-comp-bg .re-notch,
        #re-system-panel.re-no-comp-bg .re-form-group,
        #re-system-panel.re-no-comp-bg .re-data-section,
        #re-system-panel.re-no-comp-bg .re-info-card,
        #re-system-panel.re-no-comp-bg .re-contact-info,
        #re-system-panel.re-no-comp-bg .re-risk-preview,
        #re-system-panel.re-no-comp-bg .re-workflow-bar,
        #re-system-panel.re-no-comp-bg .re-history-search-input,
        #re-system-panel.re-no-comp-bg .re-history-month-header {
            background: transparent !important;
        }
        #re-system-panel.re-no-comp-bg .re-input:focus,
        #re-system-panel.re-no-comp-bg .re-select:focus,
        #re-system-panel.re-no-comp-bg .re-history-search-input:focus {
            background: rgba(255, 255, 255, 0.15);
        }
        #re-system-panel.re-no-comp-bg .re-notch > .re-input,
        #re-system-panel.re-no-comp-bg .re-notch > .re-price-wrapper {
            background: transparent !important;
        }
        #re-system-panel.re-no-comp-bg .re-input[readonly] {
            background: rgba(107, 114, 128, 0.08);
        }
        #re-system-panel.re-no-comp-bg .re-notch-readonly > .re-input,
        #re-system-panel.re-no-comp-bg .re-notch-readonly > .re-price-wrapper {
            background: rgba(107, 114, 128, 0.08) !important;
        }
        #re-system-panel.re-no-comp-bg .re-history-month-header:hover {
            background: rgba(255, 255, 255, 0.08);
        }

        /* ===== 背景图裁剪弹窗（V6.3.0）===== */
        .re-modal-bg-crop {
            width: 62vw;
            max-width: 900px;
        }

        .re-bg-crop-viewport {
            position: relative;
            width: 100%;
            overflow: hidden;
            border-radius: 8px;
            background: repeating-conic-gradient(#e5e7eb 0% 25%, #f8fafc 0% 50%) 0 0 / 16px 16px;
            cursor: grab;
            touch-action: none;
            user-select: none;
        }

        .re-bg-crop-viewport:active {
            cursor: grabbing;
        }

        .re-bg-crop-viewport img {
            position: absolute;
            top: 0;
            left: 0;
            transform-origin: 0 0;
            will-change: transform;
            pointer-events: none;
        }

        /* 三分格辅助线 */
        .re-bg-crop-grid {
            position: absolute;
            inset: 0;
            pointer-events: none;
            background-image:
                linear-gradient(to right, transparent calc(33.33% - 1px), rgba(255,255,255,0.55) 33.33%, transparent calc(33.33% + 1px)),
                linear-gradient(to right, transparent calc(66.66% - 1px), rgba(255,255,255,0.55) 66.66%, transparent calc(66.66% + 1px)),
                linear-gradient(to bottom, transparent calc(33.33% - 1px), rgba(255,255,255,0.55) 33.33%, transparent calc(33.33% + 1px)),
                linear-gradient(to bottom, transparent calc(66.66% - 1px), rgba(255,255,255,0.55) 66.66%, transparent calc(66.66% + 1px));
            box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.7);
        }

        .re-bg-crop-toolbar {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-top: 10px;
        }

        .re-bg-crop-toolbar .re-btn {
            min-width: 34px;
            padding: 5px 10px;
        }

        .re-bg-crop-scale {
            min-width: 48px;
            text-align: center;
            font-size: 12px;
            color: #6b7280;
            font-variant-numeric: tabular-nums;
        }

        .re-bg-crop-hint {
            font-size: 11px;
            color: #9ca3af;
            margin-left: 6px;
        }

        /* ==================== 审查中心 ==================== */
        /* 标题栏能量条（版本徽章右侧，zinc 深灰系：查询中绿色填充+呼吸点，停止/暂停灰色） */
        .re-review-energy {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            margin-left: 8px;
            white-space: nowrap;
        }
        .re-review-energy-bar {
            position: relative;
            width: 96px;
            height: 16px;
            border-radius: 999px;
            background: rgba(24, 24, 27, 0.82);
            border: 1px solid rgba(255, 255, 255, 0.14);
            overflow: hidden;
            flex-shrink: 0;
        }
        .re-review-energy-fill {
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            width: 0%;
            background: #71717a;
            border-radius: 999px;
            transition: width .3s ease, background .3s ease;
        }
        .re-review-energy.running .re-review-energy-fill {
            background: #10b981;
        }
        .re-review-energy-pct {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            font-weight: 600;
            color: #d4d4d8;
            letter-spacing: .3px;
        }
        .re-review-energy-count {
            font-size: 11px;
            font-weight: 600;
            color: #d4d4d8;
            font-variant-numeric: tabular-nums;
        }
        .re-review-energy.running .re-review-energy-count::before {
            content: '';
            display: inline-block;
            width: 6px;
            height: 6px;
            border-radius: 999px;
            background: #10b981;
            margin-right: 5px;
            vertical-align: 1px;
        }
        @media (prefers-reduced-motion: no-preference) {
            .re-review-energy.running .re-review-energy-count::before {
                animation: re-review-dot-blink 1.2s ease-in-out infinite;
            }
        }
        @keyframes re-review-dot-blink {
            0%, 100% { opacity: 1; }
            50% { opacity: .35; }
        }

        /* 日期卡片【审查此列】按钮（与导出/删除同款 24px 图标按钮，绿色系） */
        .re-history-day-review {
            width: 24px;
            height: 24px;
            border: none;
            background: rgba(16, 185, 129, 0.1);
            color: #10b981;
            border-radius: 4px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
        }
        .re-history-day-review:hover {
            background: rgba(16, 185, 129, 0.2);
        }
        .re-history-day-review svg {
            width: 14px;
            height: 14px;
        }
        .re-history-day-review.done {
            opacity: .4;
            cursor: pointer;
        }
        .re-history-day-review.done:hover {
            background: rgba(16, 185, 129, 0.2);
        }

        /* 审查中心页面 */
        .re-review-container {
            display: flex;
            flex-direction: column;
            gap: 10px;
            min-height: 120px;
        }
        .re-review-empty {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 40px 12px;
            color: #6b7280;
        }
        .re-review-empty svg {
            width: 36px;
            height: 36px;
            color: #d1d5db;
        }
        .re-review-empty-text {
            font-size: 13px;
        }
        .re-review-empty-tip {
            font-size: 11px;
            color: #9ca3af;
            text-align: center;
            line-height: 1.6;
        }
        .re-review-toolbar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            flex-wrap: wrap;
            background: #fff;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 8px 12px;
        }
        .re-review-toolbar-info {
            display: flex;
            align-items: baseline;
            gap: 8px;
            flex-wrap: wrap;
            min-width: 0;
        }
        .re-review-date {
            font-size: 14px;
            font-weight: 600;
            color: #18181b;
        }
        .re-review-meta {
            font-size: 11px;
            color: #6b7280;
        }
        .re-review-status-tip {
            font-size: 11px;
            font-weight: 600;
        }
        .re-review-btns {
            display: flex;
            gap: 8px;
            flex-shrink: 0;
        }
        /* 【开始查询】主按钮：墨色方碑风格（与【视频面审】按钮同款） */
        .re-review-btn {
            border: none;
            background: #18181b;
            color: #fafafa;
            font-size: 12px;
            font-weight: 600;
            letter-spacing: .5px;
            padding: 0 13px;
            height: 28px;
            line-height: 28px;
            border-radius: 6px;
            cursor: pointer;
            box-shadow: 0 1px 2px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.08);
            transition: transform .15s ease, background .15s ease, box-shadow .15s ease;
            white-space: nowrap;
        }
        .re-review-btn:hover {
            background: #27272a;
            transform: translateY(-1px);
            box-shadow: 0 3px 8px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.1);
        }
        .re-review-btn:active {
            transform: translateY(0) scale(.97);
            box-shadow: 0 1px 2px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.08);
        }
        .re-review-btn.secondary {
            background: #fff;
            color: #374151;
            border: 1px solid #d1d5db;
            box-shadow: none;
        }
        .re-review-btn.secondary:hover {
            background: #f9fafb;
            border-color: #9ca3af;
        }
        .re-review-btn:disabled {
            opacity: .45;
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
        }
        .re-review-btn:disabled:hover {
            background: #18181b;
        }
        .re-review-btn.secondary:disabled:hover {
            background: #fff;
        }

        /* 审查条目列表（三列网格，对齐历史记录行风格） */
        .re-review-list {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 4px;
        }
        .re-review-item {
            display: flex;
            align-items: center;
            gap: 7px;
            background: rgba(249, 250, 251, 0.8);
            border-radius: 8px;
            padding: 5px 8px;
            border: 1px solid transparent;
            transition: background-color .15s ease;
        }
        .re-review-item.querying {
            background: rgba(219, 234, 254, 0.35);
        }
        .re-review-item-idx {
            font-size: 10px;
            color: #9ca3af;
            font-variant-numeric: tabular-nums;
            width: 18px;
            text-align: right;
            flex-shrink: 0;
        }
        .re-review-item-name {
            font-size: 12px;
            font-weight: 600;
            color: #18181b;
            flex: 1;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .re-review-update {
            font-size: 11px;
            font-weight: 600;
            color: #6b7280;
            background: transparent;
            border: 1px solid #e5e7eb;
            border-radius: 6px;
            padding: 2px 9px;
            cursor: pointer;
            flex-shrink: 0;
            transition: color .12s ease, border-color .12s ease, background .12s ease;
        }
        .re-review-update:hover {
            color: #3b82f6;
            border-color: #93c5fd;
            background: rgba(59, 130, 246, 0.06);
        }
        .re-review-update:disabled {
            opacity: .4;
            cursor: not-allowed;
        }
        /* 【分配】按钮：疑似重新下单/待人工判断条目专属，indigo 系呼应无锁胶囊色 */
        .re-review-assign {
            font-size: 11px;
            font-weight: 600;
            color: #4f46e5;
            background: #e0e7ff;
            border: 1px solid transparent;
            border-radius: 6px;
            padding: 2px 9px;
            cursor: pointer;
            flex-shrink: 0;
            transition: color .12s ease, border-color .12s ease, background .12s ease;
        }
        .re-review-assign:hover {
            color: #4338ca;
            background: #c7d2fe;
        }
        .re-review-assign:disabled {
            opacity: .4;
            cursor: not-allowed;
        }
        /* 条目整行可点击：新标签页打开该客户后台订单 */
        .re-review-item[data-review-name] {
            cursor: pointer;
        }
        .re-review-item[data-review-name]:hover {
            background: rgba(59, 130, 246, 0.06);
            border-color: rgba(59, 130, 246, 0.45);
        }
        /* 未被筛选选中的条目：淡化灰显，不隐藏 */
        .re-review-item.dimmed {
            opacity: .28;
            filter: grayscale(.6);
        }
        .re-review-item.dimmed:hover {
            background: rgba(249, 250, 251, 0.8);
            border-color: transparent;
        }

        /* 状态筛选下拉（开始查询左侧） */
        .re-review-filter {
            font-size: 11px;
            color: #374151;
            background: #fff;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            padding: 0 4px;
            height: 28px;
            cursor: pointer;
            outline: none;
            max-width: 130px;
            flex-shrink: 0;
        }
        .re-review-filter:focus {
            border-color: #93c5fd;
        }

        /* 审查结果胶囊（审查中心列表内） */
        .re-review-tag {
            display: inline-flex;
            align-items: center;
            font-size: 10px;
            font-weight: 600;
            padding: 1px 6px;
            border-radius: 999px;
            white-space: nowrap;
            flex-shrink: 0;
            line-height: 1.5;
            margin-left: auto;
        }
        .re-review-tag-pass { background: #dcfce7; color: #16a34a; }
        .re-review-tag-other { background: #dbeafe; color: #1d4ed8; }
        .re-review-tag-reviewing { background: #ffedd5; color: #c2410c; }
        .re-review-tag-resubmit { background: #fef9c3; color: #a16207; }
        .re-review-tag-rejected { background: #fee2e2; color: #dc2626; }
        .re-review-tag-buyout { background: #fef3c7; color: #b45309; }
        .re-review-tag-nolock { background: #e0e7ff; color: #4f46e5; }
        .re-review-tag-gray { background: #f3f4f6; color: #4b5563; }
        .re-review-tag-failed { background: #fee2e2; color: #dc2626; }
        .re-review-tag-querying { background: #dbeafe; color: #2563eb; }

        /* 写回历史记录的审查结果胶囊（叠加在 re-history-tag 基础样式上） */
        .re-history-tag.re-review-tag-pass { background: #dcfce7; color: #16a34a; }
        .re-history-tag.re-review-tag-other { background: #dbeafe; color: #1d4ed8; }
        .re-history-tag.re-review-tag-reviewing { background: #ffedd5; color: #c2410c; }
        .re-history-tag.re-review-tag-resubmit { background: #fef9c3; color: #a16207; }
        .re-history-tag.re-review-tag-rejected { background: #fee2e2; color: #dc2626; }
        .re-history-tag.re-review-tag-buyout { background: #fef3c7; color: #b45309; }
        .re-history-tag.re-review-tag-nolock { background: #e0e7ff; color: #4f46e5; }
        .re-history-tag.re-review-tag-gray { background: #f3f4f6; color: #4b5563; }

        /* 「他人已通过」二选一确认弹窗内件 */
        .re-review-confirm-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 8px 10px;
        }
        .re-review-confirm-who {
            display: flex;
            flex-direction: column;
            gap: 2px;
            min-width: 0;
        }
        .re-review-confirm-name {
            font-size: 13px;
            font-weight: 600;
            color: #18181b;
        }
        .re-review-confirm-sub {
            font-size: 11px;
            color: #6b7280;
        }
        .re-review-confirm-opts {
            display: flex;
            gap: 6px;
            flex-shrink: 0;
        }
        .re-review-opt {
            font-size: 11px;
            font-weight: 600;
            color: #6b7280;
            background: #fff;
            border: 1px solid #d1d5db;
            border-radius: 999px;
            padding: 4px 12px;
            cursor: pointer;
            transition: color .12s ease, border-color .12s ease, background .12s ease;
        }
        .re-review-opt.sel-pass {
            color: #16a34a;
            border-color: #16a34a;
            background: #dcfce7;
        }
        .re-review-opt.sel-fail {
            color: #374151;
            border-color: #6b7280;
            background: #f3f4f6;
        }

    `;

    GM_addStyle(styles.replace(/font-size:\s*(\d+(?:\.\d+)?)px/g, 'font-size: calc($1px * var(--re-fs-scale, 1))'));

    document.body.insertAdjacentHTML('beforeend', panelHTML);

    const panel = document.getElementById('re-system-panel');
    const header = panel.querySelector('.re-panel-header');
    const resizeHandle = panel.querySelector('.re-panel-resize-handle');

    const staffNameInputModal = document.createElement('div');
    staffNameInputModal.id = 're-staff-input-modal';
    staffNameInputModal.className = 're-modal-overlay';
    staffNameInputModal.innerHTML = `
        <div class="re-modal" style="width: 320px;">
            <div class="re-modal-header">
                <span class="re-modal-title">请输入客服姓名</span>
            </div>
            <div class="re-modal-body" style="padding: 20px;">
                <input type="text" class="re-input" id="re-staff-input" placeholder="请输入客服姓名" style="width: 100%; margin-bottom: 16px;">
                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button class="re-contact-btn" id="re-staff-cancel">取消</button>
                    <button class="re-contact-btn" id="re-staff-confirm" style="background: #3b82f6; color: #fff; border-color: #3b82f6;">确定</button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(staffNameInputModal);

    let staffDb = null;
    let cachedStaffName = '';
    const STAFF_DB_NAME = 'ReSystemDB';
    const STAFF_STORE_NAME = 'settings';
    const STAFF_KEY = 'staffName';

    function openStaffDB() {
        return new Promise((resolve, reject) => {
            if (staffDb) {
                resolve(staffDb);
                return;
            }
            const request = indexedDB.open(STAFF_DB_NAME, 1);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                staffDb = request.result;
                resolve(staffDb);
            };
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(STAFF_STORE_NAME)) {
                    db.createObjectStore(STAFF_STORE_NAME);
                }
            };
        });
    }

    function getStaffName() {
        return new Promise((resolve, reject) => {
            openStaffDB().then(db => {
                const transaction = db.transaction(STAFF_STORE_NAME, 'readonly');
                const store = transaction.objectStore(STAFF_STORE_NAME);
                const request = store.get(STAFF_KEY);
                request.onsuccess = () => resolve(request.result || '');
                request.onerror = () => reject(request.error);
            }).catch(reject);
        });
    }

    function setStaffName(name) {
        return new Promise((resolve, reject) => {
            openStaffDB().then(db => {
                const transaction = db.transaction(STAFF_STORE_NAME, 'readwrite');
                const store = transaction.objectStore(STAFF_STORE_NAME);
                const request = store.put(name, STAFF_KEY);
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            }).catch(reject);
        });
    }

    const HISTORY_DB_NAME = 'ReSystemHistoryDB';
    const HISTORY_STORE_NAME = 'history';
    let historyDb = null;

    function openHistoryDB() {
        return new Promise((resolve, reject) => {
            if (historyDb) {
                resolve(historyDb);
                return;
            }
            const request = indexedDB.open(HISTORY_DB_NAME, 1);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                historyDb = request.result;
                resolve(historyDb);
            };
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(HISTORY_STORE_NAME)) {
                    const store = db.createObjectStore(HISTORY_STORE_NAME, { keyPath: 'id', autoIncrement: true });
                    store.createIndex('name', 'name', { unique: false });
                    store.createIndex('date', 'date', { unique: false });
                    store.createIndex('nameDate', ['name', 'date'], { unique: false });
                }
            };
        });
    }

    function saveHistoryRecord(record) {
        return new Promise((resolve, reject) => {
            openHistoryDB().then(db => {
                const transaction = db.transaction(HISTORY_STORE_NAME, 'readwrite');
                const store = transaction.objectStore(HISTORY_STORE_NAME);

                const getAllRequest = store.getAll();
                getAllRequest.onsuccess = function() {
                    const records = getAllRequest.result;
                    // 去重键：姓名 + 店铺 + 日期。
                    // 只按「姓名+店铺」会在同一客户第二次下单时命中旧记录，把新单的机型/预览/标签
                    // 覆盖到旧记录上并沿用旧日期——今天不计数、历史某天被篡改，双向失真。
                    const existingRecord = records.find(r =>
                        r.name === record.name && r.shop === record.shop && r.date === record.date
                    );

                    if (existingRecord) {
                        record.id = existingRecord.id;
                        const putRequest = store.put(record);
                        putRequest.onsuccess = () => resolve();
                        putRequest.onerror = () => reject(putRequest.error);
                    } else {
                        const addRequest = store.add(record);
                        addRequest.onsuccess = () => resolve();
                        addRequest.onerror = () => reject(addRequest.error);
                    }
                };
                getAllRequest.onerror = () => reject(getAllRequest.error);
            }).catch(reject);
        });
    }

    function deleteHistoryRecord(id) {
        return new Promise((resolve, reject) => {
            openHistoryDB().then(db => {
                const transaction = db.transaction(HISTORY_STORE_NAME, 'readwrite');
                const store = transaction.objectStore(HISTORY_STORE_NAME);
                const request = store.delete(id);
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            }).catch(reject);
        });
    }

    function deleteHistoryRecordsByDate(date) {
        return new Promise((resolve, reject) => {
            getAllHistoryRecords().then(records => {
                const idsToDelete = records.filter(r => r.date === date).map(r => r.id);
                if (idsToDelete.length === 0) {
                    resolve();
                    return;
                }
                openHistoryDB().then(db => {
                    const transaction = db.transaction(HISTORY_STORE_NAME, 'readwrite');
                    const store = transaction.objectStore(HISTORY_STORE_NAME);
                    let completed = 0;
                    idsToDelete.forEach(id => {
                        const request = store.delete(id);
                        request.onsuccess = () => {
                            completed++;
                            if (completed === idsToDelete.length) {
                                resolve();
                            }
                        };
                        request.onerror = () => reject(request.error);
                    });
                }).catch(reject);
            }).catch(reject);
        });
    }

    function deleteHistoryRecordsByMonth(month) {
        return new Promise((resolve, reject) => {
            getAllHistoryRecords().then(records => {
                const idsToDelete = records.filter(r => r.date && r.date.startsWith(month)).map(r => r.id);
                if (idsToDelete.length === 0) {
                    resolve();
                    return;
                }
                openHistoryDB().then(db => {
                    const transaction = db.transaction(HISTORY_STORE_NAME, 'readwrite');
                    const store = transaction.objectStore(HISTORY_STORE_NAME);
                    let completed = 0;
                    idsToDelete.forEach(id => {
                        const request = store.delete(id);
                        request.onsuccess = () => {
                            completed++;
                            if (completed === idsToDelete.length) {
                                resolve();
                            }
                        };
                        request.onerror = () => reject(request.error);
                    });
                }).catch(reject);
            }).catch(reject);
        });
    }

    function getAllHistoryRecords() {
        return new Promise((resolve, reject) => {
            openHistoryDB().then(db => {
                const transaction = db.transaction(HISTORY_STORE_NAME, 'readonly');
                const store = transaction.objectStore(HISTORY_STORE_NAME);
                const request = store.getAll();
                request.onsuccess = () => {
                    const records = request.result || [];
                    resolve(records);
                };
                request.onerror = () => reject(request.error);
            }).catch(reject);
        });
    }

    function exportToExcel(date, records, staffName) {
        const dateObj = new Date(date);
        const dateStr = `${dateObj.getFullYear()}${String(dateObj.getMonth() + 1).padStart(2, '0')}${String(dateObj.getDate()).padStart(2, '0')}`;
        const fileName = `${staffName}_${dateStr}.xlsx`;

        const headers = ['序号', '姓名', '机型', '店铺', '风控预览', '时间'];
        const rows = records.map((r, idx) => [
            idx + 1,
            r.name || '',
            r.model || '',
            r.shop || '',
            r.preview || '',
            r.time || ''
        ]);

        let tableHtml = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">';
        tableHtml += '<head><meta charset="UTF-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>';
        tableHtml += '<x:Name>Sheet1</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet>';
        tableHtml += '</x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body><table border="1">';
        tableHtml += '<tr>' + headers.map(h => `<th style="background:#3b82f6;color:#fff;font-weight:bold;padding:8px;">${h}</th>`).join('') + '</tr>';
        rows.forEach(row => {
            tableHtml += '<tr>' + row.map(cell => `<td style="padding:6px;border:1px solid #ddd;">${String(cell).replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>`).join('') + '</tr>';
        });
        tableHtml += '</table></body></html>';

        const blob = new Blob([tableHtml], { type: 'application/vnd.ms-excel;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = fileName;
        link.click();
        URL.revokeObjectURL(link.href);
    }

    function exportMonthToExcel(month, records, staffName) {
        const monthObj = new Date(month + '-01');
        const monthStr = `${monthObj.getFullYear()}${String(monthObj.getMonth() + 1).padStart(2, '0')}`;
        const fileName = `${staffName}_${monthStr}.xlsx`;

        const headers = ['序号', '姓名', '机型', '店铺', '风控预览', '日期', '时间'];
        const rows = records.map((r, idx) => [
            idx + 1,
            r.name || '',
            r.model || '',
            r.shop || '',
            r.preview || '',
            r.date || '',
            r.time || ''
        ]);

        let tableHtml = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">';
        tableHtml += '<head><meta charset="UTF-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>';
        tableHtml += '<x:Name>Sheet1</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet>';
        tableHtml += '</x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body><table border="1">';
        tableHtml += '<tr>' + headers.map(h => `<th style="background:#3b82f6;color:#fff;font-weight:bold;padding:8px;">${h}</th>`).join('') + '</tr>';
        rows.forEach(row => {
            tableHtml += '<tr>' + row.map(cell => `<td style="padding:6px;border:1px solid #ddd;">${String(cell).replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td>`).join('') + '</tr>';
        });
        tableHtml += '</table></body></html>';

        const blob = new Blob([tableHtml], { type: 'application/vnd.ms-excel;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = fileName;
        link.click();
        URL.revokeObjectURL(link.href);
    }

    // 当前选中的分析范围（趋势图与总览条共用）
    let analysisRange = 'month';

    // 按范围生成日期窗口（闭区间日期字符串数组）
    function getAnalysisDateWindow(range) {
        const today = new Date();
        const dates = [];
        if (range === '7d' || range === '14d') {
            const days = range === '7d' ? 7 : 14;
            for (let i = days - 1; i >= 0; i--) {
                const d = new Date(today);
                d.setDate(d.getDate() - i);
                dates.push(formatDateForAnalysis(d));
            }
        } else if (range === 'lastmonth') {
            const first = new Date(today.getFullYear(), today.getMonth() - 1, 1);
            const last = new Date(today.getFullYear(), today.getMonth(), 0);
            for (let d = new Date(first); d <= last; d.setDate(d.getDate() + 1)) {
                dates.push(formatDateForAnalysis(d));
            }
        } else { // month：本月1号到今天
            const first = new Date(today.getFullYear(), today.getMonth(), 1);
            for (let d = new Date(first); d <= today; d.setDate(d.getDate() + 1)) {
                dates.push(formatDateForAnalysis(d));
            }
        }
        return dates;
    }

    function renderAnalysisData() {
        const monthLabel = document.getElementById('re-analysis-month-label');
        const rangeLabels = {
            '7d': '近7天总量',
            '14d': '近14天总量',
            'month': '本月总量',
            'lastmonth': '上月总量'
        };
        if (monthLabel) monthLabel.textContent = rangeLabels[analysisRange] || '本月总量';

        getAllHistoryRecords().then(records => {
            const dateWindow = getAnalysisDateWindow(analysisRange);
            const dailyData = {};
            dateWindow.forEach(date => { dailyData[date] = 0; });

            records.forEach(record => {
                if (record.date && dailyData.hasOwnProperty(record.date)) {
                    dailyData[record.date]++;
                }
            });

            const sortedDates = [...dateWindow].sort();
            const editedDays = getEditedDays();
            const restDays = getRestDays();
            const chartData = sortedDates.map(date => {
                const originalCount = dailyData[date];
                const editedCount = editedDays[date];
                return {
                    date: date,
                    count: editedCount !== undefined ? editedCount : originalCount,
                    originalCount: originalCount,
                    isEdited: editedCount !== undefined
                };
            });

            // 每日通过率统计：分子=审查结果「已通过」记录数，分母=当日总量（含手动修正，与趋势图同口径）
            const recsByDate = {};
            records.forEach(r => {
                if (!r.date) return;
                if (!recsByDate[r.date]) recsByDate[r.date] = { reviewed: 0, passed: 0, nolockSkip: 0, plus: 0 };
                if (r.reviewStatus) recsByDate[r.date].reviewed++;
                if (r.reviewStatus === '已通过') recsByDate[r.date].passed++;
                if (r.reviewStatus === '无锁·跳过分配') recsByDate[r.date].nolockSkip++;
                if (r.reviewPlus) recsByDate[r.date].plus += r.reviewPlus;
            });
            const rateData = chartData.map(c => {
                const rec = recsByDate[c.date] || { reviewed: 0, passed: 0, nolockSkip: 0, plus: 0 };
                // 通过率口径 B：分母排除「无锁·跳过分配」豁免单，只算真正审查过的；
                // 计入 +1 变化基数（reviewPlus：更新重查变为已通过的新订单）
                const base = c.count - rec.nolockSkip;
                const denom = base + rec.plus;
                return {
                    date: c.date,
                    total: denom,
                    base: base,
                    rawTotal: c.count,
                    reviewed: rec.reviewed,
                    passed: rec.passed,
                    nolockSkip: rec.nolockSkip,
                    plus: rec.plus,
                    // clamp 防越界：修正总量小于已通过数时，比率封顶 100%，避免点画到图表顶边外
                    rate: rec.reviewed > 0 && denom > 0 ? Math.min(rec.passed / denom, 1) : null
                };
            });

            // 静默重绘：数据指纹没变时不播动画（drawOrderChart 读 canvas.dataset.fingerprint）
            const fingerprint = JSON.stringify(chartData) + '|' + restDays.join(',');
            drawOrderChart(chartData, fingerprint);
            drawRateChart(rateData, JSON.stringify(rateData));
            updateAnalysisStats(chartData, records, dateWindow, rateData);
        });
    }

    // 环比：与上一同长度周期比较（如本月1-8号 vs 上月1-8号；近7天 vs 再前7天）
    function calcAnalysisDelta(records, dateWindow) {
        const n = dateWindow.length;
        if (n === 0) return null;
        const winStart = new Date(dateWindow[0]);
        const winEnd = new Date(dateWindow[n - 1]);
        const spanDays = Math.round((winEnd - winStart) / 86400000) + 1;
        const prevEnd = new Date(winStart);
        prevEnd.setDate(prevEnd.getDate() - 1);
        const prevStart = new Date(prevEnd);
        prevStart.setDate(prevStart.getDate() - (spanDays - 1));

        const editedDays = getEditedDays();
        let prevTotal = 0, prevWorkDays = 0;
        for (let d = new Date(prevStart); d <= prevEnd; d.setDate(d.getDate() + 1)) {
            const ds = formatDateForAnalysis(d);
            const edited = editedDays[ds];
            const count = edited !== undefined ? edited : records.filter(r => r.date === ds).length;
            prevTotal += count;
            if (count > 0) prevWorkDays++;
        }
        return prevTotal;
    }

    function renderDeltaEl(el, current, prev) {
        if (!el) return;
        if (prev === null || prev === 0) {
            if (current > 0 && prev === 0) {
                el.textContent = '▲ 新增';
                el.className = 're-ov-delta up';
                el.style.display = '';
            } else {
                el.style.display = 'none';
            }
            return;
        }
        const pct = ((current - prev) / prev) * 100;
        const sign = pct >= 0 ? '▲' : '▼';
        el.textContent = `${sign} ${Math.abs(pct).toFixed(1)}% vs 上期`;
        el.className = 're-ov-delta ' + (pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat');
        el.style.display = '';
    }

    function formatDateForAnalysis(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function getRestDays() {
        try {
            const stored = localStorage.getItem(CONFIG.STORAGE.restDaysKey);
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            return [];
        }
    }

    function saveRestDays(days) {
        try {
            localStorage.setItem(CONFIG.STORAGE.restDaysKey, JSON.stringify(days));
        } catch (e) {}
    }

    function getEditedDays() {
        try {
            const stored = localStorage.getItem(CONFIG.STORAGE.editedDaysKey);
            return stored ? JSON.parse(stored) : {};
        } catch (e) {
            return {};
        }
    }

    function saveEditedDays(data) {
        try {
            localStorage.setItem(CONFIG.STORAGE.editedDaysKey, JSON.stringify(data));
        } catch (e) {}
    }

    function setEditedCount(date, count) {
        const editedDays = getEditedDays();
        if (count === null || count === undefined) {
            delete editedDays[date];
        } else {
            editedDays[date] = count;
        }
        saveEditedDays(editedDays);
    }

    function drawOrderChart(data, fingerprint) {
        const canvas = document.getElementById('re-order-chart');
        const tooltip = document.getElementById('re-chart-tooltip');
        if (!canvas) return;

        // 静默重绘：指纹相同则直接画最终帧，不播动画
        const skipAnim = fingerprint && canvas.dataset.fingerprint === fingerprint;
        if (fingerprint) canvas.dataset.fingerprint = fingerprint;

        const ctx = canvas.getContext('2d');
        const rect = canvas.parentElement.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        const canvasW = rect.width - 32;
        const canvasH = 220;

        canvas.width = canvasW * dpr;
        canvas.height = canvasH * dpr;
        canvas.style.width = canvasW + 'px';
        canvas.style.height = canvasH + 'px';
        ctx.scale(dpr, dpr);

        const padding = { top: 20, right: 16, bottom: 36, left: 40 };
        const chartW = canvasW - padding.left - padding.right;
        const chartH = canvasH - padding.top - padding.bottom;

        if (data.length === 0) {
            ctx.clearRect(0, 0, canvasW, canvasH);
            ctx.fillStyle = '#9ca3af';
            ctx.font = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('暂无数据', canvasW / 2, canvasH / 2);
            canvas.chartPoints = [];
            return;
        }

        const maxCount = Math.max(...data.map(d => d.count), 1);
        const yScale = chartH / (maxCount + 1);
        const xStep = chartW / (data.length - 1 || 1);
        const yGridCount = 4;
        const restDays = getRestDays();
        const chartPoints = [];

        // 从左到右绘制动画（数据未变时跳过动画直接成帧）
        const animDuration = skipAnim ? 0 : 800;
        const animStart = performance.now();

        function drawGrid() {
            ctx.strokeStyle = 'rgba(107, 114, 128, 0.08)';
            ctx.lineWidth = 1;
            for (let i = 0; i <= yGridCount; i++) {
                const y = padding.top + (chartH / yGridCount) * i;
                ctx.beginPath();
                ctx.moveTo(padding.left, y);
                ctx.lineTo(canvasW - padding.right, y);
                ctx.stroke();
                const value = Math.round(maxCount - (maxCount / yGridCount) * i);
                ctx.fillStyle = '#9ca3af';
                ctx.font = '10px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'middle';
                ctx.fillText(value.toString(), padding.left - 6, y);
            }
        }

        function drawXLabels() {
            ctx.font = '10px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            const step = Math.max(1, Math.ceil(data.length / 8));
            data.forEach((d, i) => {
                if (i % step === 0 || i === data.length - 1) {
                    const x = padding.left + i * xStep;
                    const parts = d.date.split('-');
                    ctx.fillStyle = restDays.includes(d.date) ? '#f97316' : '#9ca3af';
                    ctx.fillText(`${parts[1]}-${parts[2]}`, x, canvasH - padding.bottom + 8);
                }
            });
        }

        function animate(now) {
            const elapsed = now - animStart;
            const progress = Math.min(elapsed / animDuration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const drawCount = Math.ceil(data.length * eased);

            ctx.clearRect(0, 0, canvasW, canvasH);
            drawGrid();

            // 折线
            if (drawCount > 0) {
                ctx.beginPath();
                ctx.strokeStyle = '#3b82f6';
                ctx.lineWidth = 2;
                ctx.lineJoin = 'round';
                ctx.lineCap = 'round';
                for (let i = 0; i < drawCount; i++) {
                    const x = padding.left + i * xStep;
                    const y = padding.top + chartH - data[i].count * yScale;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();

                // 数据点
                chartPoints.length = 0;
                for (let i = 0; i < drawCount; i++) {
                    const d = data[i];
                    const x = padding.left + i * xStep;
                    const y = padding.top + chartH - d.count * yScale;
                    const isRestDay = restDays.includes(d.date);
                    const isEdited = d.isEdited;

                    chartPoints.push({ x, y, date: d.date, count: d.count, originalCount: d.originalCount, isRestDay, isEdited });

                    ctx.beginPath();
                    let pointColor = '#fff', pointStroke = '#3b82f6', pointSize = 3;
                    if (isRestDay) { pointColor = '#f97316'; pointStroke = '#ea580c'; pointSize = 5; }
                    else if (isEdited) { pointColor = '#10b981'; pointStroke = '#059669'; pointSize = 4; }

                    ctx.arc(x, y, pointSize, 0, Math.PI * 2);
                    ctx.fillStyle = pointColor;
                    ctx.fill();
                    ctx.strokeStyle = pointStroke;
                    ctx.lineWidth = 1.5;
                    ctx.stroke();

                    if (isRestDay) {
                        ctx.fillStyle = '#fff';
                        ctx.font = 'bold 7px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText('休', x, y);
                    }
                }
            }

            drawXLabels();

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                canvas.chartPoints = chartPoints;
                canvas.chartPadding = padding;
                bindChartEvents(canvas, tooltip, chartPoints, padding, canvasH);
            }
        }
        requestAnimationFrame(animate);
    }

    function bindChartEvents(canvas, tooltip, chartPoints, padding, height) {
        if (!tooltip) return;

        canvas.onmousemove = function(e) {
            const rect = canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            let found = null;
            for (const p of chartPoints) {
                if (Math.sqrt(Math.pow(mouseX - p.x, 2) + Math.pow(mouseY - p.y, 2)) <= 12) {
                    found = p;
                    break;
                }
            }
            if (found) {
                let statusLabel = '';
                if (found.isRestDay) {
                    statusLabel = '<br/><span style="color:#f97316;">[休息日]</span>';
                } else if (found.isEdited) {
                    statusLabel = `<br/><span style="color:#10b981;">[已编辑 原始: ${found.originalCount}台]</span>`;
                } else {
                    statusLabel = '<br/><span style="color:#9ca3af;font-size:11px;">点击编辑</span>';
                }
                tooltip.innerHTML = `<strong>${found.date}</strong><br/>订单：${found.count}${statusLabel}`;
                tooltip.style.display = 'block';
                tooltip.style.left = found.x + 'px';
                tooltip.style.top = (found.y - 40) + 'px';
            } else {
                tooltip.style.display = 'none';
            }
        };

        canvas.onmouseleave = function() {
            tooltip.style.display = 'none';
        };

        canvas.onclick = function(e) {
            const rect = canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            let found = null;
            for (const p of chartPoints) {
                if (Math.sqrt(Math.pow(mouseX - p.x, 2) + Math.pow(mouseY - p.y, 2)) <= 12) {
                    found = p;
                    break;
                }
            }
            if (found) {
                showDayEditModal(found);
            }
        };
    }

    function showDayEditModal(point) {
        let modal = document.getElementById('re-day-edit-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 're-day-edit-modal';
            modal.className = 're-modal-overlay';
            modal.innerHTML = `
                <div class="re-modal re-modal-day-edit">
                    <div class="re-modal-header">
                        <span class="re-modal-title" id="re-day-edit-title">编辑日期</span>
                        <button class="re-modal-close">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        </button>
                    </div>
                    <div class="re-modal-content">
                        <div class="re-day-edit-info">
                            <span>日期：</span><strong id="re-day-edit-date"></strong>
                        </div>
                        <div class="re-day-edit-info">
                            <span>原始台数：</span><span id="re-day-edit-original"></span>
                        </div>
                        <div class="re-day-edit-row">
                            <label class="re-day-edit-checkbox">
                                <input type="checkbox" id="re-day-edit-rest">
                                <span>标记为休息日</span>
                            </label>
                        </div>
                        <div class="re-day-edit-row">
                            <label>编辑台数：</label>
                            <input type="number" class="re-day-edit-input" id="re-day-edit-count" min="0" placeholder="留空则使用原始数据">
                        </div>
                    </div>
                    <div class="re-modal-footer">
                        <button class="re-btn re-btn-default" id="re-day-edit-reset">重置</button>
                        <button class="re-btn re-btn-primary" id="re-day-edit-save">保存</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);

            modal.querySelector('.re-modal-close').addEventListener('click', () => {
                modal.classList.remove('re-modal-visible');
            });

            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('re-modal-visible');
                }
            });
        }

        const dateEl = modal.querySelector('#re-day-edit-date');
        const originalEl = modal.querySelector('#re-day-edit-original');
        const restCheckbox = modal.querySelector('#re-day-edit-rest');
        const countInput = modal.querySelector('#re-day-edit-count');
        const resetBtn = modal.querySelector('#re-day-edit-reset');
        const saveBtn = modal.querySelector('#re-day-edit-save');

        if (dateEl) dateEl.textContent = point.date;
        if (originalEl) originalEl.textContent = point.originalCount;
        if (restCheckbox) restCheckbox.checked = point.isRestDay;
        if (countInput) {
            countInput.value = point.isEdited ? point.count : '';
            countInput.placeholder = `原始数据: ${point.originalCount}`;
        }

        const saveHandler = () => {
            const isRest = restCheckbox ? restCheckbox.checked : false;
            const newCount = countInput ? countInput.value : '';

            const restDays = getRestDays();
            const restIndex = restDays.indexOf(point.date);

            if (isRest && restIndex === -1) {
                restDays.push(point.date);
            } else if (!isRest && restIndex > -1) {
                restDays.splice(restIndex, 1);
            }
            saveRestDays(restDays);

            if (newCount !== '' && newCount !== null) {
                setEditedCount(point.date, parseInt(newCount, 10));
            } else {
                setEditedCount(point.date, null);
            }

            modal.classList.remove('re-modal-visible');
            renderAnalysisData();
        };

        const resetHandler = () => {
            const restDays = getRestDays();
            const restIndex = restDays.indexOf(point.date);
            if (restIndex > -1) {
                restDays.splice(restIndex, 1);
                saveRestDays(restDays);
            }
            setEditedCount(point.date, null);

            if (restCheckbox) restCheckbox.checked = false;
            if (countInput) countInput.value = '';

            modal.classList.remove('re-modal-visible');
            renderAnalysisData();
        };

        saveBtn.onclick = saveHandler;
        resetBtn.onclick = resetHandler;

        modal.classList.add('re-modal-visible');
    }

    function updateAnalysisStats(data, records, dateWindow, rateData) {
        const totalEl = document.getElementById('re-stat-total');
        const avgEl = document.getElementById('re-stat-daily-avg');
        const avgLabel = document.getElementById('re-avg-label');
        const maxOrdersEl = document.getElementById('re-stat-max-orders');
        const maxDateEl = document.getElementById('re-stat-max-date');
        const minOrdersEl = document.getElementById('re-stat-min-orders');
        const minDateEl = document.getElementById('re-stat-min-date');
        const totalDeltaEl = document.getElementById('re-ov-total-delta');
        const avgDeltaEl = document.getElementById('re-ov-avg-delta');
        const rateEl = document.getElementById('re-stat-pass-rate');
        const rateLabelEl = document.getElementById('re-rate-label');
        const rateDeltaEl = document.getElementById('re-rate-delta');

        // 通过率 KPI 卡：跟随全局范围，Σ已通过 / Σ总量；环比为上一周期百分点差（pt）
        const rateLabels = { '7d': '近7天通过率', '14d': '近14天通过率', 'month': '本月通过率', 'lastmonth': '上月通过率' };
        if (rateLabelEl) rateLabelEl.textContent = rateLabels[analysisRange] || '通过率';
        if (rateEl && Array.isArray(rateData) && rateData.length) {
            const curReviewed = rateData.reduce((s, d) => s + d.reviewed, 0);
            const curTotal = rateData.reduce((s, d) => s + d.total, 0);
            if (curReviewed > 0 && curTotal > 0) {
                const curPass = rateData.reduce((s, d) => s + d.passed, 0);
                const curRate = curPass / curTotal;
                rateEl.innerHTML = Math.floor(curRate * 100) + '<span class="re-ov-unit">%</span>';
                if (rateDeltaEl && records && dateWindow) {
                    const prevRate = calcRateDelta(records, dateWindow);
                    if (prevRate === null) {
                        rateDeltaEl.style.display = 'none';
                    } else {
                        const diffPt = (curRate - prevRate) * 100;
                        const sign = diffPt >= 0 ? '▲' : '▼';
                        rateDeltaEl.textContent = `${sign} ${Math.abs(diffPt).toFixed(1)}pt vs 上期`;
                        rateDeltaEl.className = 're-ov-delta ' + (diffPt > 0 ? 'up' : diffPt < 0 ? 'down' : 'flat');
                        rateDeltaEl.style.display = '';
                    }
                }
            } else {
                rateEl.textContent = '--';
                if (rateDeltaEl) rateDeltaEl.style.display = 'none';
            }
        } else if (rateEl) {
            rateEl.textContent = '--';
            if (rateDeltaEl) rateDeltaEl.style.display = 'none';
        }

        if (data.length === 0) {
            if (totalEl) totalEl.textContent = '0';
            if (avgEl) avgEl.textContent = '0';
            if (maxOrdersEl) maxOrdersEl.textContent = '0';
            if (maxDateEl) maxDateEl.textContent = '最高';
            if (minOrdersEl) minOrdersEl.textContent = '0';
            if (minDateEl) minDateEl.textContent = '最低';
            return;
        }

        const total = data.reduce((sum, d) => sum + d.count, 0);
        // 工作日日均：排除 0 单日（休息日、未开单日不计入分母）
        const workDays = data.filter(d => d.count > 0);
        const avg = workDays.length > 0 ? (total / workDays.length).toFixed(1) : '0';
        if (avgLabel) avgLabel.textContent = `工作日日均（${workDays.length}天）`;

        let maxItem = data[0], minItem = data[0];
        data.forEach(d => {
            if (d.count > maxItem.count) maxItem = d;
            if (d.count < minItem.count) minItem = d;
        });

        if (totalEl) totalEl.textContent = total;
        if (avgEl) avgEl.textContent = avg;
        if (maxOrdersEl) maxOrdersEl.innerHTML = `${maxItem.count} <span class="re-ov-unit">台</span>`;
        if (maxDateEl) maxDateEl.textContent = `最高 · ${maxItem.date.slice(5)}`;
        if (minOrdersEl) minOrdersEl.innerHTML = `${minItem.count} <span class="re-ov-unit">台</span>`;
        if (minDateEl) minDateEl.textContent = `最低 · ${minItem.date.slice(5)}`;

        // 环比上一同长度周期
        if (records && dateWindow) {
            const prevTotal = calcAnalysisDelta(records, dateWindow);
            renderDeltaEl(totalDeltaEl, total, prevTotal);
            if (prevTotal !== null && prevTotal > 0) {
                const prevWindow = getPrevWindowData(records, dateWindow);
                const prevWorkDays = prevWindow.filter(c => c > 0).length;
                const prevAvg = prevWorkDays > 0 ? prevTotal / prevWorkDays : 0;
                const curAvg = workDays.length > 0 ? total / workDays.length : 0;
                if (prevAvg > 0) {
                    const pct = ((curAvg - prevAvg) / prevAvg) * 100;
                    const sign = pct >= 0 ? '▲' : '▼';
                    if (avgDeltaEl) {
                        avgDeltaEl.textContent = `${sign} ${Math.abs(pct).toFixed(1)}% vs 上期`;
                        avgDeltaEl.className = 're-ov-delta ' + (pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat');
                        avgDeltaEl.style.display = '';
                    }
                } else if (avgDeltaEl) {
                    avgDeltaEl.style.display = 'none';
                }
            } else if (avgDeltaEl) {
                avgDeltaEl.style.display = 'none';
            }
        }
    }

    // 上一周期的每日台数数组（与 calcAnalysisDelta 同窗口规则）
    function getPrevWindowData(records, dateWindow) {
        const n = dateWindow.length;
        if (n === 0) return [];
        const winStart = new Date(dateWindow[0]);
        const winEnd = new Date(dateWindow[n - 1]);
        const spanDays = Math.round((winEnd - winStart) / 86400000) + 1;
        const prevEnd = new Date(winStart);
        prevEnd.setDate(prevEnd.getDate() - 1);
        const prevStart = new Date(prevEnd);
        prevStart.setDate(prevStart.getDate() - (spanDays - 1));

        const editedDays = getEditedDays();
        const counts = [];
        for (let d = new Date(prevStart); d <= prevEnd; d.setDate(d.getDate() + 1)) {
            const ds = formatDateForAnalysis(d);
            const edited = editedDays[ds];
            counts.push(edited !== undefined ? edited : records.filter(r => r.date === ds).length);
        }
        return counts;
    }

    // 上一周期通过率：Σ已通过 / Σ总量（总量口径含手动修正，与 KPI 当前通过率同口径）
    function calcRateDelta(records, dateWindow) {
        const n = dateWindow.length;
        if (!n) return null;
        const winStart = new Date(dateWindow[0]);
        const winEnd = new Date(dateWindow[n - 1]);
        const spanDays = Math.round((winEnd - winStart) / 86400000) + 1;
        const prevEnd = new Date(winStart);
        prevEnd.setDate(prevEnd.getDate() - 1);
        const prevStart = new Date(prevEnd);
        prevStart.setDate(prevStart.getDate() - (spanDays - 1));

        const editedDays = getEditedDays();
        let prevPass = 0, prevTotal = 0;
        for (let d = new Date(prevStart); d <= prevEnd; d.setDate(d.getDate() + 1)) {
            const ds = formatDateForAnalysis(d);
            const edited = editedDays[ds];
            const dayRecs = records.filter(r => r.date === ds);
            // 与当前口径一致：分母排除「无锁·跳过分配」豁免单，并计入 +1 变化基数（reviewPlus）
            prevTotal += (edited !== undefined ? edited : dayRecs.length) - dayRecs.filter(r => r.reviewStatus === '无锁·跳过分配').length + dayRecs.reduce((s, r) => s + (r.reviewPlus || 0), 0);
            prevPass += dayRecs.filter(r => r.reviewStatus === '已通过').length;
        }
        if (prevTotal <= 0) return null;
        return prevPass / prevTotal;
    }

    // 每日通过率波动折线图：绿色折线，y 轴固定 0–100%；未审查日断点，0% 全未通过日画红点
    function drawRateChart(data, fingerprint) {
        const canvas = document.getElementById('re-rate-chart');
        const tooltip = document.getElementById('re-rate-tooltip');
        if (!canvas) return;

        // 静默重绘：指纹相同则直接画最终帧，不播动画
        const skipAnim = fingerprint && canvas.dataset.fingerprint === fingerprint;
        if (fingerprint) canvas.dataset.fingerprint = fingerprint;

        const ctx = canvas.getContext('2d');
        const rect = canvas.parentElement.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        const canvasW = rect.width - 32;
        const canvasH = 220;

        canvas.width = canvasW * dpr;
        canvas.height = canvasH * dpr;
        canvas.style.width = canvasW + 'px';
        canvas.style.height = canvasH + 'px';
        ctx.scale(dpr, dpr);

        const padding = { top: 20, right: 16, bottom: 36, left: 40 };
        const chartW = canvasW - padding.left - padding.right;
        const chartH = canvasH - padding.top - padding.bottom;

        const hasAny = data.some(d => d.rate !== null);
        if (!data.length || !hasAny) {
            ctx.clearRect(0, 0, canvasW, canvasH);
            ctx.fillStyle = '#9ca3af';
            ctx.font = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('该时段暂无审查数据（先用审查中心写回结果）', canvasW / 2, canvasH / 2);
            canvas.ratePoints = [];
            return;
        }

        const xStep = chartW / (data.length - 1 || 1);
        const yOf = (rate) => padding.top + chartH - rate * chartH;
        const restDays = getRestDays();
        const chartPoints = [];

        const animDuration = skipAnim ? 0 : 800;
        const animStart = performance.now();

        function drawGrid() {
            ctx.strokeStyle = 'rgba(107, 114, 128, 0.08)';
            ctx.lineWidth = 1;
            for (let i = 0; i <= 4; i++) {
                const y = padding.top + (chartH / 4) * i;
                ctx.beginPath();
                ctx.moveTo(padding.left, y);
                ctx.lineTo(canvasW - padding.right, y);
                ctx.stroke();
                const value = 100 - 25 * i;
                ctx.fillStyle = '#9ca3af';
                ctx.font = '10px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'middle';
                ctx.fillText(value + '%', padding.left - 6, y);
            }
        }

        function drawXLabels() {
            ctx.font = '10px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            const step = Math.max(1, Math.ceil(data.length / 8));
            data.forEach((d, i) => {
                if (i % step === 0 || i === data.length - 1) {
                    const x = padding.left + i * xStep;
                    const parts = d.date.split('-');
                    ctx.fillStyle = restDays.includes(d.date) ? '#f97316' : '#9ca3af';
                    ctx.fillText(`${parts[1]}-${parts[2]}`, x, canvasH - padding.bottom + 8);
                }
            });
        }

        function animate(now) {
            const elapsed = now - animStart;
            const progress = Math.min(elapsed / animDuration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const drawCount = Math.ceil(data.length * eased);

            ctx.clearRect(0, 0, canvasW, canvasH);
            drawGrid();

            // 折线分段绘制：rate===null（当日未审查）处断开
            const segments = [];
            let curSeg = null;
            for (let i = 0; i < drawCount; i++) {
                const d = data[i];
                if (d.rate === null) {
                    if (curSeg) { segments.push(curSeg); curSeg = null; }
                    continue;
                }
                const x = padding.left + i * xStep;
                const y = yOf(d.rate);
                if (!curSeg) curSeg = [{ x, y }];
                else curSeg.push({ x, y });
            }
            if (curSeg) segments.push(curSeg);

            ctx.strokeStyle = '#16a34a';
            ctx.lineWidth = 2;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            segments.forEach(seg => {
                ctx.beginPath();
                seg.forEach((p, i) => {
                    if (i === 0) ctx.moveTo(p.x, p.y);
                    else ctx.lineTo(p.x, p.y);
                });
                ctx.stroke();
            });

            // 数据点：0% 全未通过 = 红点，其余绿描边
            chartPoints.length = 0;
            for (let i = 0; i < drawCount; i++) {
                const d = data[i];
                if (d.rate === null) continue;
                const x = padding.left + i * xStep;
                const y = yOf(d.rate);
                const isZero = d.passed === 0 && d.reviewed > 0;
                chartPoints.push({ x, y, date: d.date, rate: d.rate, passed: d.passed, base: d.base, plus: d.plus || 0, total: d.total, reviewed: d.reviewed, nolockSkip: d.nolockSkip || 0, isZero });

                ctx.beginPath();
                ctx.arc(x, y, 3.5, 0, Math.PI * 2);
                ctx.fillStyle = '#fff';
                ctx.fill();
                ctx.strokeStyle = isZero ? '#dc2626' : '#16a34a';
                ctx.lineWidth = 1.5;
                ctx.stroke();
                if (isZero) {
                    ctx.beginPath();
                    ctx.arc(x, y, 2, 0, Math.PI * 2);
                    ctx.fillStyle = '#dc2626';
                    ctx.fill();
                }
            }

            drawXLabels();

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                canvas.ratePoints = chartPoints;
                bindRateChartEvents(canvas, tooltip, chartPoints);
            }
        }
        requestAnimationFrame(animate);
    }

    // 通过率图交互：hover 显示明细 tooltip（点击不开放编辑，编辑在订单趋势图）
    function bindRateChartEvents(canvas, tooltip, chartPoints) {
        if (!tooltip) return;

        canvas.onmousemove = function(e) {
            const rect = canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            let found = null;
            for (const p of chartPoints) {
                if (Math.hypot(mouseX - p.x, mouseY - p.y) <= 12) {
                    found = p;
                    break;
                }
            }
            if (found) {
                const pct = Math.floor(found.rate * 100);
                const denomText = found.base + (found.plus ? '+' + found.plus : '');
                const extra = found.isZero
                    ? '<br/><span style="color:#ef4444;">已通过 0 / 有效 ' + denomText + ' 单 [全部未通过]</span>'
                    : '<br/><span style="color:#9ca3af;font-size:11px;">已通过 ' + found.passed + ' / 有效 ' + denomText + ' 单（已审查 ' + found.reviewed + (found.nolockSkip ? '，无锁豁免 ' + found.nolockSkip : '') + (found.plus ? '，含新单 +' + found.plus : '') + '）</span>';
                tooltip.innerHTML = `<strong>${found.date}</strong><br/>通过率：${pct}%${extra}`;
                tooltip.style.display = 'block';
                tooltip.style.left = found.x + 'px';
                tooltip.style.top = (found.y - 40) + 'px';
            } else {
                tooltip.style.display = 'none';
            }
        };

        canvas.onmouseleave = function() {
            tooltip.style.display = 'none';
        };

        canvas.onclick = null;
    }

    // 机型图当前展示数量（Top 5 / Top 10）
    let modelTopN = 5;

    function renderModelAnalysis() {
        getAllHistoryRecords().then(records => {
            // 机型图与趋势图共用时间范围
            const dateWindow = getAnalysisDateWindow(analysisRange);
            const dateSet = new Set(dateWindow);

            const modelMap = {};
            records.forEach(record => {
                if (!record.model || !record.date || !dateSet.has(record.date)) return;
                const name = simplifyModelName(record.model);
                if (!modelMap[name]) modelMap[name] = { name, total: 0, dates: {} };
                modelMap[name].total++;
                modelMap[name].dates[record.date] = (modelMap[name].dates[record.date] || 0) + 1;
            });

            const allModels = Object.values(modelMap).sort((a, b) => b.total - a.total);
            const topModels = allModels.slice(0, modelTopN);
            const grandTotal = allModels.reduce((s, m) => s + m.total, 0);

            drawModelChart({ models: topModels, grandTotal });
            renderModelLegend(allModels, grandTotal);
        });
    }

    function simplifyModelName(model) {
        if (!model) return '未知';
        const patterns = [
            /(iPhone\s*\d+\s*Pro\s*Max)/i,
            /(iPhone\s*\d+\s*Pro)/i,
            /(iPhone\s*\d+\s*Plus)/i,
            /(iPhone\s*\d+\s*mini)/i,
            /(iPhone\s*\d+)/i,
            /(\d+\s*Pro\s*Max)/i,
            /(\d+\s*Pro)/i,
            /(\d+\s*Plus)/i,
            /(\d+\s*mini)/i,
            /(iPhone\s*(?:SE|XR|XS))/i
        ];
        for (const pattern of patterns) {
            const match = model.match(pattern);
            if (match) {
                let result = match[1].replace(/\s+/g, '').trim();
                result = result.replace(/iPhone/i, 'iPhone ');
                result = result.replace(/(\d+)Pro/i, '$1 Pro');
                result = result.replace(/ProMax/i, 'Pro Max');
                result = result.replace(/(\d+)Plus/i, '$1 Plus');
                result = result.replace(/(\d+)mini/i, '$1 mini');
                return result.trim();
            }
        }
        if (model.includes('iPhone')) return 'iPhone 其他';
        if (model.length > 15) return model.substring(0, 15) + '...';
        return model;
    }

    // 机型横向条形图：DOM 实现（替代原 Canvas 五线折线，机型名+总量+占比+峰值一行可读）
    // 点击横条行可展开该机型的每日审核量柱状图
    function drawModelChart(data) {
        const wrap = document.getElementById('re-model-chart-wrap');
        if (!wrap) return;
        // 记住当前展开的机型（重渲染时保持展开态）
        const expandedName = wrap.dataset.expanded || null;
        wrap.innerHTML = '';

        if (!data.models || data.models.length === 0) {
            wrap.innerHTML = '<div class="re-model-empty">暂无机型数据</div>';
            return;
        }

        const maxTotal = Math.max(...data.models.map(m => m.total), 1);
        const grandTotal = data.grandTotal || data.models.reduce((s, m) => s + m.total, 0);
        const dateWindow = getAnalysisDateWindow(analysisRange);

        data.models.forEach(model => {
            const peak = Math.max(...Object.values(model.dates), 0);
            const pct = grandTotal > 0 ? ((model.total / grandTotal) * 100).toFixed(1) : '0';
            const widthPct = Math.max((model.total / maxTotal) * 100, 8);
            const isExpanded = expandedName === model.name;

            const item = document.createElement('div');
            item.className = 're-mbar-item';

            const row = document.createElement('div');
            row.className = 're-mbar-row' + (isExpanded ? ' expanded' : '');
            row.innerHTML = `
                <span class="re-mbar-name" title="${model.name}">${model.name}</span>
                <div class="re-mbar-track">
                    <div class="re-mbar-fill" style="width: 0%; background: linear-gradient(90deg, #60a5fa, #2563eb);">${model.total} 台</div>
                </div>
                <span class="re-mbar-meta"><b>${pct}%</b> · 峰值 ${peak}/天</span>
            `;
            item.appendChild(row);

            // 每日柱状图（展开态渲染）
            if (isExpanded) {
                item.appendChild(buildModelDailyBars(model, dateWindow));
            }

            // 点击行切换展开/收起（stopPropagation：重渲染会移除本行节点，
            // 若让事件冒泡到 document，外点关闭判定 panel.contains(已脱离的target)=false 会误关主面板）
            row.addEventListener('click', function(e) {
                e.stopPropagation();
                const nowExpanded = wrap.dataset.expanded !== model.name;
                wrap.dataset.expanded = nowExpanded ? model.name : '';
                drawModelChart(data);
            });

            wrap.appendChild(item);
            // 入场动画：下一帧展开到目标宽度
            requestAnimationFrame(() => {
                const fill = row.querySelector('.re-mbar-fill');
                if (fill) fill.style.width = widthPct + '%';
            });
        });
    }

    // 单个机型的每日审核量柱状图（DOM 实现：柱 + 悬停日期/台数）
    function buildModelDailyBars(model, dateWindow) {
        const box = document.createElement('div');
        box.className = 're-mdaily-box';
        const maxDay = Math.max(...dateWindow.map(d => model.dates[d] || 0), 1);
        const showLabelStep = Math.max(1, Math.ceil(dateWindow.length / 10));

        dateWindow.forEach((date, i) => {
            const count = model.dates[date] || 0;
            const hPct = Math.max((count / maxDay) * 100, count > 0 ? 6 : 2);
            const col = document.createElement('div');
            col.className = 're-mdaily-col' + (count > 0 ? '' : ' zero');
            col.style.height = hPct + '%';
            col.dataset.tip = `${date} · ${count} 台`;
            // 日期标签（稀疏显示防拥挤）
            if (i % showLabelStep === 0 || i === dateWindow.length - 1) {
                col.dataset.label = date.slice(5);
            }
            box.appendChild(col);
        });
        return box;
    }

    function renderModelLegend(allModels, grandTotal) {
        const legendEl = document.getElementById('re-model-legend');
        if (!legendEl) return;
        legendEl.innerHTML = '';
        if (allModels.length === 0) {
            legendEl.style.display = 'none';
            return;
        }
        legendEl.style.display = '';
        const shown = allModels.slice(0, modelTopN);
        const restCount = allModels.length - shown.length;
        const restTotal = allModels.slice(modelTopN).reduce((s, m) => s + m.total, 0);
        const summary = document.createElement('span');
        summary.className = 're-legend-item';
        summary.style.cursor = 'default';
        summary.textContent = `共 ${allModels.length} 个机型 · ${grandTotal} 台` + (restCount > 0 ? ` · 其余 ${restCount} 个机型 ${restTotal} 台` : '');
        legendEl.appendChild(summary);
    }

    // 历史记录浮卡（单例 DOM + 显示/隐藏定时器）
    // 交互为 Lightbox 模式：悬停记录行 → 浮出小卡片预览；点击行/卡片 → 放大居中模态；
    // 收起只走显式动作：点击卡片外部任意处 / 点击卡片本体或 ✕ / 按 Esc（不再依据鼠标移动轨迹判定）
    let histHoverCardEl = null;
    let histHoverBackdropEl = null;
    let histHoverShowTimer = null;
    let histHoverHideTimer = null;
    let histHoverDocListenersBound = false;

    function getHistoryHoverCard() {
        if (histHoverCardEl && document.body.contains(histHoverCardEl)) return histHoverCardEl;
        histHoverBackdropEl = document.createElement('div');
        histHoverBackdropEl.className = 're-history-hover-backdrop';
        document.body.appendChild(histHoverBackdropEl);

        histHoverCardEl = document.createElement('div');
        histHoverCardEl.className = 're-history-hover-card';
        histHoverCardEl.innerHTML = `
            <button class="re-history-hover-card-close" type="button" title="收起 (Esc)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
            <div class="re-history-hover-card-head">
                <span class="re-history-hover-card-name"></span>
                <span class="re-history-hover-card-time"></span>
            </div>
            <div class="re-history-hover-card-tags">
                <span class="re-history-hover-card-model"></span>
                <span class="re-history-hover-card-shop"></span>
            </div>
            <div class="re-history-hover-card-remark">
                <span class="re-history-hover-card-remark-label">备注快照</span>
                <span class="re-history-hover-card-remark-text"></span>
            </div>
        `;
        document.body.appendChild(histHoverCardEl);
        // 鼠标移入小卡片：保持显示（放大改为点击触发，悬停不再自动 zoom）
        histHoverCardEl.addEventListener('mouseenter', function() {
            if (histHoverCardEl.classList.contains('zoomed')) return;
            clearTimeout(histHoverHideTimer);
            clearTimeout(histHoverShowTimer);
        });
        // 移出未放大的小卡片：延迟隐藏；放大态为模态，不受鼠标移出影响
        histHoverCardEl.addEventListener('mouseleave', function() {
            if (histHoverCardEl.classList.contains('zoomed')) return;
            clearTimeout(histHoverShowTimer);
            histHoverHideTimer = setTimeout(hideHistoryHoverCard, 100);
        });
        // 点击卡片：✕ 或点击本体收起（框选文本准备复制时不收起）；小卡片点击 → 放大居中
        histHoverCardEl.addEventListener('click', function(e) {
            e.stopPropagation();
            if (e.target.closest('.re-history-hover-card-close')) {
                hideHistoryHoverCard();
                return;
            }
            if (histHoverCardEl.classList.contains('zoomed')) {
                const sel = window.getSelection();
                if (sel && sel.toString()) return;
                hideHistoryHoverCard();
            } else {
                zoomHistoryHoverCard();
            }
        });
        // document 级监听只绑定一次（卡片重建不重复注册）
        if (!histHoverDocListenersBound) {
            histHoverDocListenersBound = true;
            // 放大态按 Esc 收起
            document.addEventListener('keydown', function(e) {
                if (e.key === 'Escape' && histHoverCardEl && histHoverCardEl.classList.contains('zoomed')) {
                    hideHistoryHoverCard();
                }
            });
            // 放大态点击卡片外部（含遮罩、面板）收起；该点击仅用于收起卡片，
            // stopPropagation 阻止它继续触发「面板外点关闭」（卡片挂 body 上，不在 panel 内）
            document.addEventListener('click', function(e) {
                if (histHoverCardEl && histHoverCardEl.classList.contains('zoomed') && !histHoverCardEl.contains(e.target)) {
                    hideHistoryHoverCard();
                    e.stopPropagation();
                }
            }, true);
        }
        return histHoverCardEl;
    }

    // 放大为模态（Lightbox）：卡片居中至主面板 60% 大小，点亮背景遮罩
    function zoomHistoryHoverCard() {
        if (!histHoverCardEl) return;
        clearTimeout(histHoverShowTimer);
        clearTimeout(histHoverHideTimer);
        histHoverCardEl.classList.add('zoomed');
        if (histHoverBackdropEl) histHoverBackdropEl.classList.add('show');
    }

    // 收集当前订单的胶囊标签快照（自动处理成功存历史时调用）
    function collectOrderTags() {
        const tags = [];
        if (typeof noLockModeActive !== 'undefined' && noLockModeActive) tags.push('无锁模式');
        if (document.querySelector('#re-expand-restrict-badge .re-history-same-model')) tags.push('历史同机型');
        if (typeof isSameDeviceModel === 'function' && isSameDeviceModel()) tags.push('设备相同');
        if (isHuaweiSeries()) tags.push('华为系列');
        if (!noLockModeActive) {
            const appStoreMode = getAppStoreBadgeMode();
            if (appStoreMode === 'both') tags.push('双限');
            else if (appStoreMode === 'plan2') tags.push('单限');
        }
        try {
            const headerText = panel.querySelector('.re-header-data')?.textContent || '';
            const orderCountMatch = headerText.match(/客户办单[：:](\d+)次/);
            // 办单次数未知（顶栏显示 --）时不打复购标签，避免把「没抓到」写成长期历史数据
            const orderCountNum = orderCountMatch ? parseInt(orderCountMatch[1], 10) : 0;
            if (orderCountNum > 0 && orderCountNum >= CONFIG.THRESHOLD.repeatCustomer) tags.push('复购客户');
            const ageMatch = headerText.match(/(\d+)岁/);
            if (ageMatch && parseInt(ageMatch[1], 10) > CONFIG.THRESHOLD.overageAge) tags.push('超龄客户');
        } catch (e) {}
        return tags;
    }

    // 兼容旧记录漏存的标签，只用记录自己的机型/备注快照补显，不改写原记录。
    function getHistoryRecordTags(record) {
        const tags = Array.isArray(record.tags) ? record.tags.slice() : [];
        if (/huawei/i.test(record.model || '') && !tags.includes('华为系列')) tags.push('华为系列');
        const remarkText = String(record.preview || '').replace(/[【】]/g, '');
        const hasLegacy = remarkText.includes('需限制AppStore')
            || remarkText.includes('方案1和2均需限制AppStore')
            || remarkText.includes('仅方案2需限制AppStore');
        const hasBoth = remarkText.includes(APPSTORE_RESTRICTION_REMARK_BOTH);
        const hasPlan2 = remarkText.includes(APPSTORE_RESTRICTION_REMARK_PLAN2);
        // 旧标签 AppStore限制 无法区分单双限，按双限展示；新记录直接读快照文案。
        if ((hasLegacy || hasBoth) && !tags.includes('双限') && !tags.includes('AppStore限制')) tags.push('双限');
        if (hasPlan2 && !hasBoth && !tags.includes('单限')) tags.push('单限');
        return tags;
    }

    // 历史标签 → 样式类映射
    function getHistoryTagClass(tag) {
        if (tag === '无锁模式') return 're-history-tag-nolock';
        if (tag === '复购客户') return 're-history-tag-repeat';
        return 're-history-tag-risk';
    }

    // 历史标签筛选状态（月份标题右侧下拉，全局生效）
    let historyTagFilter = '';

    const HISTORY_TAG_OPTIONS = ['无锁模式', '复购客户', '超龄客户', '设备相同', '历史同机型', '华为系列', '双限', '单限'];

    // 筛选下拉的选项 HTML（月份标题与空态操作栏共用）
    function buildTagFilterOptionsHtml() {
        return '<option value="">按标签筛选</option>' +
            HISTORY_TAG_OPTIONS.map(t => `<option value="${t}" ${historyTagFilter === t ? 'selected' : ''}>${t}</option>`).join('');
    }

    // 筛选下拉事件绑定（change 重渲染 / click 阻止冒泡）
    function bindTagFilterSelect(sel) {
        sel.addEventListener('change', function(e) {
            e.stopPropagation();
            historyTagFilter = this.value;
            const searchInput = document.getElementById('re-history-search');
            renderHistoryRecords(searchInput ? searchInput.value : '');
        });
        sel.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    }

    function showHistoryHoverCard(itemEl) {
        const card = getHistoryHoverCard();
        card.querySelector('.re-history-hover-card-name').textContent = decodeURIComponent(itemEl.getAttribute('data-name') || '') || '未知';
        card.querySelector('.re-history-hover-card-time').textContent = itemEl.getAttribute('data-time') || '';
        card.querySelector('.re-history-hover-card-model').textContent = decodeURIComponent(itemEl.getAttribute('data-model') || '') || '未知机型';
        card.querySelector('.re-history-hover-card-shop').textContent = decodeURIComponent(itemEl.getAttribute('data-shop') || '') || '未知店铺';
        const previewText = decodeURIComponent(itemEl.getAttribute('data-preview') || '');
        card.querySelector('.re-history-hover-card-remark-text').textContent = previewText || '（无备注）';

        // 标签胶囊快照（下单时的胶囊状态）
        const tagsWrap = card.querySelector('.re-history-hover-card-tags');
        tagsWrap.querySelectorAll('.re-history-tag').forEach(el => el.remove());
        let tagsArr = [];
        try {
            tagsArr = JSON.parse(decodeURIComponent(itemEl.getAttribute('data-tags') || '') || '[]');
        } catch (e) { tagsArr = []; }
        (Array.isArray(tagsArr) ? tagsArr : []).forEach(t => {
            const span = document.createElement('span');
            span.className = 're-history-tag ' + getHistoryTagClass(t);
            span.textContent = t;
            tagsWrap.appendChild(span);
        });

        // fixed 定位：默认出现在行右侧，越界时向左翻转，底部钳制在视口内
        card.classList.add('show');
        const rect = itemEl.getBoundingClientRect();
        const cardH = card.offsetHeight;
        const cardW = 300;
        let left = rect.right + 4;
        if (left + cardW > window.innerWidth - 8) {
            left = Math.max(8, rect.left - cardW - 4);
            card.classList.add('flip-left');
        } else {
            card.classList.remove('flip-left');
        }
        let top = rect.top;
        if (top + cardH > window.innerHeight - 8) {
            top = Math.max(8, window.innerHeight - cardH - 8);
        }
        card.style.left = left + 'px';
        card.style.top = top + 'px';
    }

    function hideHistoryHoverCard() {
        if (histHoverCardEl) {
            histHoverCardEl.classList.remove('show', 'zoomed');
        }
        if (histHoverBackdropEl) {
            histHoverBackdropEl.classList.remove('show');
        }
    }

    /* ---------- 风控预览详情 Lightbox（V6.7.0）：点击风控预览展开的分组浮窗 ---------- */
    let riskDetailCardEl = null;
    let riskDetailBackdropEl = null;
    let riskDetailDocBound = false;
    // updateRiskPreview 每次刷新时写入分组明细：[{title, items}]
    let lastRiskPreviewGroups = [];

    function getRiskDetailCard() {
        if (riskDetailCardEl && document.body.contains(riskDetailCardEl)) return riskDetailCardEl;
        riskDetailBackdropEl = document.createElement('div');
        riskDetailBackdropEl.className = 're-risk-detail-backdrop';
        document.body.appendChild(riskDetailBackdropEl);

        riskDetailCardEl = document.createElement('div');
        riskDetailCardEl.className = 're-risk-detail-card';
        riskDetailCardEl.innerHTML = `
            <div class="re-risk-detail-head">
                <span class="re-risk-detail-title">风控预览详情</span>
                <button class="re-risk-detail-close" type="button" title="收起 (Esc)">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
            </div>
            <div class="re-risk-detail-body"></div>
        `;
        document.body.appendChild(riskDetailCardEl);
        // 点击卡片本体不收起（允许框选文本复制）；✕ 单独处理
        riskDetailCardEl.addEventListener('click', function(e) {
            e.stopPropagation();
            if (e.target.closest('.re-risk-detail-close')) {
                hideRiskDetailCard();
            }
        });
        // document 级监听只绑定一次（卡片重建不重复注册）
        if (!riskDetailDocBound) {
            riskDetailDocBound = true;
            // 放大态按 Esc 收起
            document.addEventListener('keydown', function(e) {
                if (e.key === 'Escape' && riskDetailCardEl && riskDetailCardEl.classList.contains('zoomed')) {
                    hideRiskDetailCard();
                }
            });
            // 放大态点击卡片外部（含遮罩、面板）收起；有文本选区（框选中）不收起；
            // stopPropagation 防止该点击继续触发「面板外点关闭」（卡片挂 body 上，不在 panel 内）
            document.addEventListener('click', function(e) {
                if (riskDetailCardEl && riskDetailCardEl.classList.contains('zoomed') && !riskDetailCardEl.contains(e.target)) {
                    if (window.getSelection && String(window.getSelection())) return;
                    hideRiskDetailCard();
                    e.stopPropagation();
                }
            }, true);
        }
        return riskDetailCardEl;
    }

    // 渲染分组明细：短前缀「标签：值」拆两栏对齐，无短标签的自由文本整行显示
    function renderRiskDetailBody() {
        const body = riskDetailCardEl.querySelector('.re-risk-detail-body');
        body.innerHTML = '';
        let rendered = 0;
        lastRiskPreviewGroups.forEach(function(group) {
            if (!group.items.length) return;
            rendered++;
            const sec = document.createElement('div');
            sec.className = 're-risk-detail-section';
            const title = document.createElement('div');
            title.className = 're-risk-detail-section-title';
            title.textContent = group.title;
            sec.appendChild(title);
            group.items.forEach(function(text) {
                const row = document.createElement('div');
                row.className = 're-risk-detail-row';
                const sep = text.indexOf('：');
                if (sep > 0 && sep <= 12) {
                    const label = document.createElement('span');
                    label.className = 're-risk-detail-label';
                    label.textContent = text.slice(0, sep);
                    const value = document.createElement('span');
                    value.className = 're-risk-detail-value';
                    value.textContent = text.slice(sep + 1);
                    row.appendChild(label);
                    row.appendChild(value);
                } else {
                    row.classList.add('re-risk-detail-row-plain');
                    row.textContent = text;
                }
                sec.appendChild(row);
            });
            body.appendChild(sec);
        });
        if (!rendered) {
            body.innerHTML = '<div style="color:#9ca3af;font-size:13px;">暂无数据</div>';
        }
    }

    // 从预览锚点位置生长到屏幕中央（与历史浮卡同款 Lightbox 动画）
    function openRiskDetailCard(anchorEl) {
        const card = getRiskDetailCard();
        renderRiskDetailBody();
        card.classList.remove('zoomed');
        card.classList.add('show');
        const rect = anchorEl.getBoundingClientRect();
        card.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - 40)) + 'px';
        card.style.top = Math.max(8, Math.min(rect.top, window.innerHeight - 40)) + 'px';
        void card.offsetWidth; // 先在锚点旁定位，再放大，产生从预览生长到屏幕中央的动画
        card.classList.add('zoomed');
        if (riskDetailBackdropEl) riskDetailBackdropEl.classList.add('show');
    }

    function hideRiskDetailCard() {
        if (riskDetailCardEl) {
            riskDetailCardEl.classList.remove('show', 'zoomed');
        }
        if (riskDetailBackdropEl) {
            riskDetailBackdropEl.classList.remove('show');
        }
    }

    function renderHistoryRecords(searchTerm = '') {
        const container = document.getElementById('re-history-container');
        const emptyEl = document.getElementById('re-history-empty');

        if (!container) return;

        getAllHistoryRecords().then(savedRecords => {
            const records = savedRecords.map(record => ({ ...record, tags: getHistoryRecordTags(record) }));
            let filteredRecords = records;
            const term = searchTerm.trim().toLowerCase();

            if (term) {
                filteredRecords = filteredRecords.filter(record =>
                    record.name && record.name.toLowerCase().includes(term)
                );
            }

            // 按标签筛选（月份标题右侧下拉，全局生效，与搜索词叠加）
            if (historyTagFilter) {
                filteredRecords = filteredRecords.filter(record =>
                    Array.isArray(record.tags) && record.tags.includes(historyTagFilter)
                );
            }

            if (filteredRecords.length === 0) {
                if (emptyEl) emptyEl.style.display = 'flex';
                container.innerHTML = '';
                if (term || historyTagFilter) {
                    const noResult = document.createElement('div');
                    noResult.className = 're-history-no-result';
                    const filterDesc = historyTagFilter ? (term ? `"${searchTerm.trim()}" + 标签「${historyTagFilter}」` : `标签「${historyTagFilter}」`) : `"${searchTerm.trim()}"`;
                    noResult.innerHTML = `
                        <svg class="re-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                        <div class="re-empty-text">未找到 ${filterDesc} 相关记录</div>
                    `;
                    container.appendChild(noResult);
                    // 保留筛选操作栏：无结果时月份标题（含下拉）已被清空，这里补一个下拉可切换/清除筛选
                    if (historyTagFilter) {
                        const filterBar = document.createElement('div');
                        filterBar.className = 're-history-empty-filter';
                        filterBar.innerHTML = `<select class="re-history-tag-filter" title="按标签筛选历史记录">${buildTagFilterOptionsHtml()}</select>`;
                        container.appendChild(filterBar);
                        bindTagFilterSelect(filterBar.querySelector('select'));
                    }
                } else {
                    container.appendChild(emptyEl);
                }
                return;
            }

            if (emptyEl) emptyEl.style.display = 'none';

            // 按月份分组，再按日期分组
            // 两份分组：groupedByMonth 只用于「列表显示」（跟随搜索/标签筛选）；
            // groupedAllByMonth 用全量记录，专供通过率统计与 Excel 导出——
            // 否则搜一个客户就会把当日通过率变成这个人的通过率。
            function groupRecords(list) {
                const grouped = {};
                list.forEach(record => {
                    if (!record.date) return;
                    const month = record.date.substring(0, 7); // "2025-06"
                    if (!grouped[month]) {
                        grouped[month] = {};
                    }
                    const date = record.date;
                    if (!grouped[month][date]) {
                        grouped[month][date] = [];
                    }
                    grouped[month][date].push(record);
                });
                // 每个日期内按时间排序
                Object.keys(grouped).forEach(month => {
                    Object.keys(grouped[month]).forEach(date => {
                        grouped[month][date].sort((a, b) => {
                            if (a.time && b.time) {
                                return b.time.localeCompare(a.time);
                            }
                            return b.id - a.id;
                        });
                    });
                });
                return grouped;
            }

            const groupedByMonth = groupRecords(filteredRecords);
            const groupedAllByMonth = groupRecords(records);

            // 当前月份（默认展开）
            const currentMonth = new Date().toISOString().substring(0, 7);

            // 按月份倒序排序
            const sortedMonths = Object.keys(groupedByMonth).sort((a, b) => b.localeCompare(a));

            let monthSectionsHtml = '';

            sortedMonths.forEach(month => {
                const monthObj = new Date(month + '-01');
                const monthStr = `${monthObj.getFullYear()}年${monthObj.getMonth() + 1}月`;
                const monthData = groupedByMonth[month];
                // 月通过率一律用全量分组计算（筛选只影响列表显示，不影响统计口径）
                const monthAllData = groupedAllByMonth[month] || {};
                const monthAllRecords = Object.values(monthAllData).reduce((all, arr) => all.concat(arr), []);
                const monthTotalCount = monthAllRecords.length;
                // 月通过率：该月审查结果为「已通过」（绿标）/ 有效分母；口径 B：分母排除「无锁·跳过分配」豁免单，
                // 并计入 +1 变化基数（reviewPlus，当月累计）；无审查记录则不显示
                const monthReviewed = monthAllRecords.filter(it => it.reviewStatus).length;
                const monthPass = monthAllRecords.filter(it => it.reviewStatus === '已通过').length;
                const monthNoLock = monthAllRecords.filter(it => it.reviewStatus === '无锁·跳过分配').length;
                const monthPlus = monthAllRecords.reduce((s, it) => s + (it.reviewPlus || 0), 0);
                const monthBase = monthTotalCount - monthNoLock;
                const monthDenom = monthBase + monthPlus;
                const monthRateHtml = monthReviewed > 0
                    ? `<span class="re-history-month-rate" title="已通过 ${monthPass} / 有效 ${monthBase}${monthPlus ? '+' + monthPlus : ''} 单（无锁豁免 ${monthNoLock}，共 ${monthTotalCount} 单）">月通过率 ${monthDenom > 0 ? Math.floor(monthPass / monthDenom * 100) + '%' : '--'}</span>`
                    : '';
                const isCurrentMonth = month === currentMonth;

                // 生成该月份下的所有日期卡片
                let dayCards = [];
                const sortedDates = Object.keys(monthData).sort((a, b) => new Date(b) - new Date(a));

                sortedDates.forEach(date => {
                    const dateObj = new Date(date);
                    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
                    const dateStr = `${dateObj.getMonth() + 1}月${dateObj.getDate()}日`;
                    const weekStr = weekDays[dateObj.getDay()];
                    const items = monthData[date];
                const totalCount = items.length;
                const displayCount = 4;
                const hasMore = totalCount > displayCount;
                // 当日通过率同样用全量分组（筛选不影响口径）
                const dayFullItems = (groupedAllByMonth[month] && groupedAllByMonth[month][date]) || items;
                const dayFullCount = dayFullItems.length;
                // 当日通过率：审查结果为「已通过」（绿标）/ 有效分母；口径 B：分母排除「无锁·跳过分配」豁免单，
                // 并计入 +1 变化基数（reviewPlus：更新重查变为已通过的新订单）；无审查记录则不显示
                const dayReviewed = dayFullItems.filter(it => it.reviewStatus).length;
                const dayPass = dayFullItems.filter(it => it.reviewStatus === '已通过').length;
                const dayNoLock = dayFullItems.filter(it => it.reviewStatus === '无锁·跳过分配').length;
                const dayPlus = dayFullItems.reduce((s, it) => s + (it.reviewPlus || 0), 0);
                const dayBase = dayFullCount - dayNoLock;
                const dayDenom = dayBase + dayPlus;
                const dayRateHtml = dayReviewed > 0
                    ? `<span class="re-history-day-rate" title="已通过 ${dayPass} / 有效 ${dayBase}${dayPlus ? '+' + dayPlus : ''} 单（无锁豁免 ${dayNoLock}，共 ${dayFullCount} 单）">通过率 ${dayDenom > 0 ? Math.floor(dayPass / dayDenom * 100) + '%' : '--'}</span>`
                    : '';

                let itemsHtml = '';
                items.forEach((item, index) => {
                    const isHidden = index >= displayCount;
                    const timeStr = (item.time || '').substring(0, 5);
                    const itemTags = Array.isArray(item.tags) ? item.tags : [];
                    // 审查中心写回的审查结果胶囊（排在最前，与既有标签同排展示）
                    const reviewTagHtml = item.reviewStatus
                        ? `<span class="re-history-tag ${item.reviewStatusCls || 're-review-tag-gray'}" title="审查中心审查结果">${item.reviewStatus}</span>`
                        : '';
                    const tagsHtml = reviewTagHtml + itemTags.map(t =>
                        `<span class="re-history-tag ${getHistoryTagClass(t)}">${t}</span>`
                    ).join('');
                    itemsHtml += `
                        <div class="re-history-item ${isHidden ? 're-history-item-hidden' : ''}" data-id="${item.id}"
                             data-name="${encodeURIComponent(item.name || '')}"
                             data-time="${timeStr}"
                             data-model="${encodeURIComponent(item.model || '')}"
                             data-shop="${encodeURIComponent(item.shop || '')}"
                             data-preview="${encodeURIComponent(item.preview || '')}"
                             data-tags="${encodeURIComponent(JSON.stringify(itemTags))}">
                            <span class="re-history-item-name" title="${item.name || ''}">${item.name || '未知'}</span>
                            <span class="re-history-item-time">${timeStr}</span>
                            <span class="re-history-item-model" title="${item.model || ''}">${item.model || '未知机型'}</span>
                            <span class="re-history-item-shop" title="${item.shop || ''}">${item.shop || '未知店铺'}</span>
                            <span class="re-history-item-tags">${tagsHtml}</span>
                            <button class="re-history-item-delete" data-id="${item.id}" title="删除">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="18" y1="6" x2="6" y2="18"></line>
                                    <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                            </button>
                        </div>
                    `;
                });

                dayCards.push(`
                    <div class="re-history-day-card" data-date="${date}">
                        <div class="re-history-day-header">
                            <span class="re-history-day-title">${dateStr} <span style="font-weight:400;color:#6b7280;">${weekStr}</span></span>
                            <span class="re-history-day-count">共 ${totalCount} 条</span>
                            ${dayRateHtml}
                            <div class="re-history-day-actions">
                                ${buildReviewThisColumnBtn(date)}
                                <button class="re-history-day-export" data-date="${date}" title="导出Excel">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                        <polyline points="7 10 12 15 17 10"></polyline>
                                        <line x1="12" y1="15" x2="12" y2="3"></line>
                                    </svg>
                                </button>
                                <button class="re-history-day-delete" data-date="${date}" title="删除当日记录">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <polyline points="3 6 5 6 21 6"></polyline>
                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <div class="re-history-day-content collapsed">
                            ${itemsHtml}
                            <button class="re-history-day-more" data-date="${date}" style="${hasMore ? '' : 'display:none;'}">展开剩余 ${totalCount - displayCount} 条</button>
                            <button class="re-history-day-collapse" data-date="${date}" style="display:none;">收起</button>
                        </div>
                    </div>
                `);
                });

                // 日期卡片放入自适应栅格容器（宽屏自动3列、常规2列，无需手动分组）
                const rowsHtml = `<div class="re-history-day-row">${dayCards.join('')}</div>`;

                // 生成月份折叠容器
                monthSectionsHtml += `
                    <div class="re-history-month-section ${isCurrentMonth ? 'expanded' : 'collapsed'}" data-month="${month}">
                        <div class="re-history-month-header">
                            <button class="re-history-month-toggle" data-month="${month}">
                                <svg class="re-history-month-toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="${isCurrentMonth ? '6 9 12 15 18 9' : '9 18 15 12 9 6'}"></polyline>
                                </svg>
                            </button>
                            <span class="re-history-month-title">${monthStr}</span>
                            <span class="re-history-month-count">共 ${monthTotalCount} 条</span>
                            ${monthRateHtml}
                            <select class="re-history-tag-filter" data-month="${month}" title="按标签筛选历史记录">
                                ${buildTagFilterOptionsHtml()}
                            </select>
                            <button class="re-history-month-export" data-month="${month}" title="导出整月数据">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                    <polyline points="7 10 12 15 17 10"></polyline>
                                    <line x1="12" y1="15" x2="12" y2="3"></line>
                                </svg>
                            </button>
                            <button class="re-history-month-delete" data-month="${month}" title="删除此月份所有记录">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                            </button>
                        </div>
                        <div class="re-history-month-content ${isCurrentMonth ? '' : 're-hidden'}">
                            ${rowsHtml}
                        </div>
                    </div>
                `;
            });

            container.innerHTML = monthSectionsHtml;

            // 按标签筛选（月份标题右侧下拉，全局生效；与搜索词叠加）
            container.querySelectorAll('.re-history-tag-filter').forEach(sel => {
                bindTagFilterSelect(sel);
            });

            // 月份折叠交互
            container.querySelectorAll('.re-history-month-toggle').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const section = this.closest('.re-history-month-section');
                    const content = section.querySelector('.re-history-month-content');
                    const icon = this.querySelector('.re-history-month-toggle-icon polyline');

                    if (content.classList.contains('re-hidden')) {
                        // 展开
                        content.classList.remove('re-hidden');
                        section.classList.remove('collapsed');
                        section.classList.add('expanded');
                        icon.setAttribute('points', '6 9 12 15 18 9');
                    } else {
                        // 折叠
                        content.classList.add('re-hidden');
                        section.classList.remove('expanded');
                        section.classList.add('collapsed');
                        icon.setAttribute('points', '9 18 15 12 9 6');
                    }
                });
            });

            // 月份导出交互
            container.querySelectorAll('.re-history-month-export').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const month = this.getAttribute('data-month');
                    const monthRecords = [];
                    // 导出用全量分组：筛选只影响列表显示，不应截断导出的数据
                    const monthData = groupedAllByMonth[month];
                    if (monthData) {
                        Object.keys(monthData).sort((a, b) => new Date(b) - new Date(a)).forEach(date => {
                            monthRecords.push(...monthData[date]);
                        });
                    }
                    if (monthRecords.length > 0) {
                        getStaffName().then(staffName => {
                            exportMonthToExcel(month, monthRecords, staffName || '客服');
                        });
                    }
                });
            });

            // 月份删除交互
            container.querySelectorAll('.re-history-month-delete').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const month = this.getAttribute('data-month');
                    const monthObj = new Date(month + '-01');
                    const monthStr = `${monthObj.getFullYear()}年${monthObj.getMonth() + 1}月`;

                    if (confirm(`确定删除 ${monthStr} 的所有记录？`)) {
                        deleteHistoryRecordsByMonth(month).then(() => {
                            const searchInput = document.getElementById('re-history-search');
                            const term = searchInput ? searchInput.value.trim() : '';
                            renderHistoryRecords(term);
                        }).catch(err => {
                            alert('删除失败，请重试');
                        });
                    }
                });
            });

            container.querySelectorAll('.re-history-day-more').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const card = this.closest('.re-history-day-card');
                    const content = card.querySelector('.re-history-day-content');
                    const collapseBtn = card.querySelector('.re-history-day-collapse');

                    content.classList.add('expanded');
                    content.classList.remove('collapsed');
                    const hiddenItems = card.querySelectorAll('.re-history-item-hidden');
                    hiddenItems.forEach(item => {
                        item.classList.remove('re-history-item-hidden');
                    });
                    this.style.display = 'none';
                    collapseBtn.style.display = 'flex';
                });
            });

            container.querySelectorAll('.re-history-day-collapse').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const card = this.closest('.re-history-day-card');
                    const content = card.querySelector('.re-history-day-content');
                    const moreBtn = card.querySelector('.re-history-day-more');
                    const items = card.querySelectorAll('.re-history-item');
                    const displayCount = 4;

                    items.forEach((item, index) => {
                        if (index >= displayCount) {
                            item.classList.add('re-history-item-hidden');
                        }
                    });

                    content.classList.remove('expanded');
                    content.classList.add('collapsed');
                    this.style.display = 'none';
                    if (items.length > displayCount) {
                        moreBtn.style.display = 'flex';
                    }
                });
            });

            container.querySelectorAll('.re-history-item').forEach(item => {
                // 悬停浮出完整信息卡（120ms 延迟防扫视闪烁），备注查看已由浮卡承担
                item.addEventListener('mouseenter', function() {
                    if (histHoverCardEl && histHoverCardEl.classList.contains('zoomed')) return; // 模态态不响应悬停
                    if (window.getSelection && String(window.getSelection())) return; // 有文本选区（框选中/已框选）不弹卡，避免遮挡选中内容
                    clearTimeout(histHoverHideTimer);
                    clearTimeout(histHoverShowTimer);
                    const el = this;
                    histHoverShowTimer = setTimeout(function() {
                        showHistoryHoverCard(el);
                    }, 120);
                });
                item.addEventListener('mouseleave', function() {
                    if (histHoverCardEl && histHoverCardEl.classList.contains('zoomed')) return; // 模态态不受移出影响
                    clearTimeout(histHoverShowTimer);
                    histHoverHideTimer = setTimeout(hideHistoryHoverCard, 200);
                });
                // 框选识别：按下记起点，按住拖动超阈值（4px）视为框选而非点击
                let hDownX = 0, hDownY = 0, hDragging = false;
                item.addEventListener('mousedown', function(e) {
                    hDownX = e.clientX; hDownY = e.clientY; hDragging = false;
                    // 按下即收起悬停浮卡并清定时器：用户可能要框选文本，浮卡不能挡住
                    if (histHoverCardEl && !histHoverCardEl.classList.contains('zoomed')) {
                        clearTimeout(histHoverShowTimer);
                        clearTimeout(histHoverHideTimer);
                        hideHistoryHoverCard();
                    } else {
                        clearTimeout(histHoverShowTimer);
                    }
                });
                item.addEventListener('mousemove', function(e) {
                    if (e.buttons && Math.hypot(e.clientX - hDownX, e.clientY - hDownY) > 4) hDragging = true;
                });
                // 点击记录行 → 浮卡放大为模态（Lightbox）；放大态下点击任意处的收起由全局捕获监听统一处理
                item.addEventListener('click', function() {
                    if (hDragging) return; // 按下后拖动过 → 框选文本，不打开浮卡
                    if (window.getSelection && String(window.getSelection())) return; // 松开时有选中文本 → 框选，不打开浮卡
                    clearTimeout(histHoverShowTimer);
                    clearTimeout(histHoverHideTimer);
                    showHistoryHoverCard(this);
                    void histHoverCardEl.offsetWidth; // 先在行旁定位，再放大，产生从行生长到屏幕中央的动画
                    zoomHistoryHoverCard();
                });
            });

            // 滚动历史列表时收起浮卡（fixed 定位避免错位）
            container.removeEventListener('scroll', hideHistoryHoverCard);
            container.addEventListener('scroll', hideHistoryHoverCard);

            container.querySelectorAll('.re-history-item-delete').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const id = parseInt(this.getAttribute('data-id'));
                    if (confirm('确定删除此记录？')) {
                        deleteHistoryRecord(id).then(() => {
                            const searchInput = document.getElementById('re-history-search');
                            const term = searchInput ? searchInput.value.trim() : '';
                            renderHistoryRecords(term);
                        }).catch(err => {
                        });
                    }
                });
            });

            container.querySelectorAll('.re-history-day-review').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    loadDateIntoReview(this.getAttribute('data-date'));
                });
            });

            container.querySelectorAll('.re-history-day-export').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const date = this.getAttribute('data-date');
                    let dateRecords = [];
                    // 导出用全量分组（同上）；找不到时明确提示，不再静默导出空文件
                    for (const month of Object.values(groupedAllByMonth)) {
                        if (month[date]) {
                            dateRecords = month[date];
                            break;
                        }
                    }
                    if (!dateRecords.length) {
                        showErrorToast('该日无记录可导出');
                        return;
                    }
                    getStaffName().then(staffName => {
                        exportToExcel(date, dateRecords, staffName || '客服');
                    });
                });
            });

            container.querySelectorAll('.re-history-day-delete').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const date = this.getAttribute('data-date');
                    if (confirm('确定删除 ' + date + ' 的所有记录？')) {
                        deleteHistoryRecordsByDate(date).then(() => {
                            const searchInput = document.getElementById('re-history-search');
                            const term = searchInput ? searchInput.value.trim() : '';
                            renderHistoryRecords(term);
                        }).catch(err => {
                        });
                    }
                });
            });

        }).catch(err => {
        });
    }

    const historySearchInput = document.getElementById('re-history-search');
    let searchTimeout = null;
    if (historySearchInput) {
        historySearchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            const term = this.value.trim();
            searchTimeout = setTimeout(() => {
                renderHistoryRecords(term);
            }, CONFIG.TIME.debounceDelay);
        });
    }

    // ==================== 审查中心 ====================
    const REVIEW_QUEUE_KEY = 're_review_queue_v1';
    let reviewQueue = null;
    let reviewRunning = false;
    let reviewAbortFlag = false;
    let reviewStaffName = '';
    let reviewFilter = ''; // 状态筛选（''=全部；不隐藏条目，仅淡化未选中状态；重渲染保持，刷新重置）

    function saveReviewQueue() {
        try { GM_setValue(REVIEW_QUEUE_KEY, JSON.stringify(reviewQueue)); } catch (e) {}
    }

    function loadReviewQueue() {
        try {
            const raw = GM_getValue(REVIEW_QUEUE_KEY, null);
            reviewQueue = raw ? JSON.parse(raw) : null;
        } catch (e) { reviewQueue = null; }
        if (reviewQueue && Array.isArray(reviewQueue.items)) {
            // 页面刷新恢复：中断在「查询中」的条目退回待查询，运行标志复位（等同停止态）
            // assigning 为运行态，持久化残留会导致按钮卡在「分配中…」，恢复时统一清除
            reviewQueue.items.forEach(it => { if (it.status === 'querying') it.status = 'pending'; it.assigning = false; });
            reviewQueue.running = false;
        } else {
            reviewQueue = null;
        }
    }
    loadReviewQueue();

    function sleepReview(ms) {
        return new Promise(r => setTimeout(r, ms));
    }

    function getLocalTodayStr() {
        const now = new Date();
        return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    }

    // 按 id 增量更新历史记录字段（不走 saveHistoryRecord 的 name+shop 全局去重，避免误更新其他日期记录）
    function updateHistoryRecordFields(id, fields) {
        return new Promise((resolve, reject) => {
            openHistoryDB().then(db => {
                const tx = db.transaction(HISTORY_STORE_NAME, 'readwrite');
                const store = tx.objectStore(HISTORY_STORE_NAME);
                const getReq = store.get(id);
                getReq.onsuccess = () => {
                    const rec = getReq.result;
                    if (!rec) { resolve(false); return; }
                    Object.assign(rec, fields);
                    const putReq = store.put(rec);
                    putReq.onsuccess = () => resolve(true);
                    putReq.onerror = () => reject(putReq.error);
                };
                getReq.onerror = () => reject(getReq.error);
            }).catch(reject);
        });
    }

    async function ensureReviewStaffName() {
        if (reviewStaffName) return reviewStaffName;
        try { reviewStaffName = (await getStaffName()) || ''; } catch (e) { reviewStaffName = ''; }
        if (!reviewStaffName) {
            const el = document.getElementById('re-staff-name');
            if (el) reviewStaffName = (el.textContent || '').trim();
        }
        if (!reviewStaffName) reviewStaffName = cachedStaffName || '';
        return reviewStaffName;
    }

    // 日期卡片【审查此列】按钮（当日除外；已审查完毕的日期置灰）
    function buildReviewThisColumnBtn(date) {
        if (date === getLocalTodayStr()) return '';
        const isDone = reviewQueue && reviewQueue.completed && reviewQueue.date === date;
        return `
            <button class="re-history-day-review${isDone ? ' done' : ''}" data-date="${date}" title="${isDone ? '该日已审查完毕，点击可重新审查' : '审查此列：将该日客户移入审查中心批量审查'}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            </button>`;
    }

    // 后台订单状态词表（判定与提取双用）
    const REVIEW_STATE_WORDS = ['待归还', '待审核', '已退单', '已买断', '已发货', '待发货', '已完结', '待支付', '已取消'];
    const REVIEW_STATE_RE = REVIEW_STATE_WORDS.join('|');

    // 从单元格提取「字段：值」：优先 DOM 定位独立字段元素（后台每字段一个标签），
    // 避免紧凑模板相邻字段在 textContent 粘连导致正则吞字（如「状态：待归还」后紧跟「风控结果：」被读成「待归还风控结果」）
    function extractReviewField(cell, label) {
        if (!cell) return '';
        const els = cell.querySelectorAll('p, div, span');
        let exact = null;
        els.forEach(el => {
            const t = (el.textContent || '').trim();
            if (t.indexOf(label) === 0 && (!exact || exact.contains(el))) exact = el;
        });
        if (exact) return exact.textContent.trim().replace(new RegExp('^' + label + '[：:]\\s*'), '').trim();
        return '';
    }

    // 按姓名查询预授权订单（全状态视图 state=-2，按授权时间排序），解析每行的客服/状态/身份证尾号/客服备注
    // min_create_time/max_create_time 显式传空值，覆盖后台默认起始日期筛选，确保能查到历史订单
    async function queryReviewOrderByName(name) {
        const url = 'https://backendproenv.aixzu.com/app-pre-auth-order/index?operation_type=0&source=-1&rent_plan=-1&business_type=-1&state=-2&staff_id=&video_review_staff_id=0&sort_key=auth_time&name='
            + encodeURIComponent(name) + '&out_order_no=&min_create_time=&max_create_time=';
        const resp = await fetch(url, { credentials: 'include' });
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const html = await resp.text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const rows = doc.querySelectorAll('#table tbody tr');
        const orders = [];
        rows.forEach(tr => {
            const orderCell = tr.querySelector('td:nth-child(4)');
            const orderText = orderCell ? (orderCell.textContent || '') : '';
            const orderNoMatch = orderText.match(/订单号[：:]\s*(\d+)/);
            if (!orderCell || !orderNoMatch) return; // 跳过非订单数据行

            // 状态：DOM 提取优先。模板存在破损标签（</p 缺 ">"），浏览器会把「状态：XXX」和下一字段
            // （如「风控结果：」）合并进同一元素，提取值可能粘连——白名单截取 + 字段切断双保险
            let state = extractReviewField(orderCell, '状态');
            if (state && !REVIEW_STATE_WORDS.includes(state)) {
                const innerMatch = state.match(new RegExp('(' + REVIEW_STATE_RE + ')'));
                if (innerMatch) {
                    state = innerMatch[1];
                } else {
                    // 白名单外的未知新状态：按下一个字段标签切断粘连
                    state = state.split(/风控结果|客服机编号|创建时间|二级商户名称|是否旧机抵首付|增值服务/)[0].trim();
                }
            }
            if (!state) {
                const stateMatch = orderText.match(new RegExp('状态[：:]\\s*(' + REVIEW_STATE_RE + ')'));
                state = stateMatch ? stateMatch[1] : '';
            }

            // td2 客服信息：视频面审客服（可能为空；DOM 优先，正则 fallback）
            const staffCell = tr.querySelector('td:nth-child(2)');
            let videoStaff = extractReviewField(staffCell, '视频面审客服');
            // 防止空值占位把下一个字段「客服机编号」当成客服名（模板 p 合并时会出现）
            if (videoStaff && /^(审单客服|视频面审客服|客服机编号|客服备注)/.test(videoStaff)) {
                videoStaff = '';
            }
            if (!videoStaff && staffCell) {
                const m = (staffCell.textContent || '').match(/视频面审客服[：:]\s*(?!(?:审单客服|客服机编号|客服备注)[：:]?)([^\s：:；;，,]{0,12})/);
                if (m) videoStaff = m[1].trim();
            }

            // td3 客户信息：身份证号取后4位（兼容掩码与字母格式）
            let idTail = '';
            const custCell = tr.querySelector('td:nth-child(3)');
            if (custCell) {
                const idMatch = (custCell.textContent || '').match(/身份证号[：:]\s*([A-Za-z0-9*]+)/);
                if (idMatch) idTail = idMatch[1].slice(-4);
            }

            // 客服备注（⑤.1 比对用）：老版 8 列在 td8，新版主页 7 列在 td7，取最后一列兼容两者
            const remarkCell = tr.querySelector('td:last-child');
            const remark = remarkCell ? (remarkCell.textContent || '').trim() : '';

            orders.push({
                orderNo: orderNoMatch[1],
                state: state,
                videoStaff: videoStaff,
                idTail: idTail,
                remark: remark
            });
        });
        return orders;
    }

    // 五分支判定：只看搜索结果第一个订单；hasNoLockTag 用于豁免「无锁不满足跳过分配」的单
    function judgeReviewOrder(rows, staffName, hasNoLockTag) {
        if (!rows || !rows.length) return { type: 'notfound', text: '未查到' };
        const first = rows[0];
        const staff = (first.videoStaff || '').trim();
        const state = (first.state || '').trim();
        const idTail = (first.idTail || '').trim();

        // ① 客服=自己 + 待归还/已发货 → 已通过（已发货在待归还之后，面审已通过且机器已寄出，同通过道理）
        if (staff && staff === staffName && (state === '待归还' || state === '已发货')) return { type: 'pass', text: '已通过' };
        // ② 客服=他人 + 待归还 → 他人已通过（写回前需人工二选一）
        if (staff && staff !== staffName && state === '待归还') return { type: 'otherpass', text: staff + ' 已通过', otherStaff: staff };
        // ③ 客服=自己 + 待审核 → 审核中
        if (staff && staff === staffName && state === '待审核') return { type: 'reviewing', text: '审核中' };
        // ④ 客服=自己 + 已退单 → 已退单
        if (staff && staff === staffName && state === '已退单') return { type: 'rejected', text: '已退单' };
        // 豁免分支：无锁不满足的单自动处理跳过客服分配（后台客服为空）——
        // 该客户历史记录带「无锁模式」tag 且客服为空 + 待归还，判定为自己跳过分配的单，不再走⑤误报「疑似重新下单」
        // （无锁达标的单正常分配，客服非空，不会命中此分支）
        if (!staff && state === '待归还' && hasNoLockTag) {
            return { type: 'nolockskip', text: '无锁·跳过分配' };
        }
        // ⑤ 客服=空 + 待归还 → ⑤.1 比对同身份证尾号且客服备注含面板客服名的订单
        // firstOrderNo：第一单订单号，供【分配】按钮把该单认领给自己
        if (!staff && state === '待归还') {
            const matched = rows.find(r => r.idTail && idTail && r.idTail === idTail && (r.remark || '').includes(staffName));
            if (matched) return { type: 'resubmit', text: '疑似重新下单', refOrder: matched.orderNo, firstOrderNo: first.orderNo };
            return { type: 'manual', text: '待人工判断', firstOrderNo: first.orderNo };
        }
        // 未覆盖情况：直接显示后台原文状态（已买断、客服空+其他状态、客服他人+待审核等）
        return { type: 'raw', text: state || '未知状态', rawState: state, rawStaff: staff };
    }

    // 条目 → 胶囊展示（text + 配色类 + 悬浮解释）
    function getReviewStatusMeta(item) {
        if (item.status === 'pending') return { text: '待查询', cls: 're-review-tag-gray', tip: '尚未查询，点【开始查询】批量处理' };
        if (item.status === 'querying') return { text: '查询中…', cls: 're-review-tag-querying', tip: '正在请求后台查询该客户订单' };
        if (item.status === 'failed') return { text: '查询失败', cls: 're-review-tag-failed', err: item.errorMsg || '', tip: '请求异常：' + (item.errorMsg || '网络错误') + '，点【更新】重试' };
        const r = item.result || {};
        switch (r.type) {
            case 'pass': return { text: '已通过', cls: 're-review-tag-pass', tip: '后台第一单：视频面审客服=你，状态=待归还/已发货' };
            case 'otherpass': return { text: (r.otherStaff || '他人') + ' 已通过 · 待确认', cls: 're-review-tag-other', tip: '后台第一单：视频面审客服=' + (r.otherStaff || '他人') + '，状态=待归还；写回前需逐条二选一确认' };
            case 'reviewing': return { text: '审核中', cls: 're-review-tag-reviewing', tip: '后台第一单：视频面审客服=你，状态=待审核' };
            case 'resubmit': return { text: '疑似重新下单', cls: 're-review-tag-resubmit', tip: '后台第一单：客服为空、状态=待归还，且找到同身份证尾号+客服备注含你名的订单' };
            case 'rejected': return { text: '已退单', cls: 're-review-tag-rejected', tip: '后台第一单：视频面审客服=你，状态=已退单' };
            case 'nolockskip': return { text: '无锁·跳过分配', cls: 're-review-tag-nolock', tip: '无锁不满足的单自动处理跳过客服分配（后台客服为空），已豁免审查' };
            case 'manual': return { text: '待人工判断', cls: 're-review-tag-gray', tip: '后台第一单：客服为空、状态=待归还，未找到关联订单；处理完毕时需二选一确认最终状态（人工标记不计入重新分配基数）' };
            case 'notfound': return { text: '未查到', cls: 're-review-tag-gray', tip: '按姓名搜索后台无订单记录' };
            case 'raw':
                // 后台原文状态分色：已买断=金、待审核=橙、其余=灰
                if (r.rawState === '已买断') return { text: '已买断', cls: 're-review-tag-buyout', tip: '后台状态=已买断（未命中判定规则组合），显示原文' };
                if (r.rawState === '待审核') return { text: '待审核', cls: 're-review-tag-reviewing', tip: '后台状态=待审核，客服非你（空或他人），显示原文' };
                return { text: r.text || '未知', cls: 're-review-tag-gray', tip: '后台原文状态：' + (r.rawState || '未知') + '（未命中判定规则组合）' };
            default: return { text: r.text || '未知', cls: 're-review-tag-gray', tip: '' };
        }
    }

    // 标题栏能量条：查询中绿色+呼吸点，停止/暂停灰色；completed 后隐藏
    function updateReviewEnergyBar() {
        const el = document.getElementById('re-review-energy');
        if (!el) return;
        if (!reviewQueue || reviewQueue.completed) { el.style.display = 'none'; return; }
        const total = reviewQueue.items.length;
        const done = reviewQueue.items.filter(it => it.status === 'done').length;
        const pct = total ? Math.floor(done / total * 100) : 0;
        el.style.display = 'inline-flex';
        el.classList.toggle('running', reviewRunning);
        const fill = el.querySelector('.re-review-energy-fill');
        const pctEl = el.querySelector('.re-review-energy-pct');
        const cntEl = el.querySelector('.re-review-energy-count');
        if (fill) fill.style.width = pct + '%';
        if (pctEl) pctEl.textContent = pct + '%';
        if (cntEl) cntEl.textContent = done + '/' + total;
    }

    // 渲染审查中心页面
    function renderReviewCenter() {
        const container = document.getElementById('re-review-container');
        if (!container) return;

        if (!reviewQueue) {
            container.innerHTML = `
                <div class="re-review-empty">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-4"/></svg>
                    <div class="re-review-empty-text">审查中心暂无待审查数据</div>
                    <div class="re-review-empty-tip">请到【历史订单】点击日期卡片上的【审查此列】按钮<br>将该日客户移入审查中心进行批量审查</div>
                </div>`;
            updateReviewEnergyBar();
            return;
        }

        const items = reviewQueue.items;
        const total = items.length;
        const doneCount = items.filter(it => it.status === 'done').length;
        const pendingCount = items.filter(it => it.status === 'pending').length;
        const failedCount = items.filter(it => it.status === 'failed').length;
        const allDone = doneCount === total;
        const completed = !!reviewQueue.completed;

        const d = new Date(reviewQueue.date + 'T00:00:00');
        const dateStr = (d.getMonth() + 1) + '月' + d.getDate() + '日';

        let statusTip;
        if (completed) {
            statusTip = '<span class="re-review-status-tip" style="color:#16a34a;">该日审查完毕，结果已写回历史订单</span>';
        } else if (reviewRunning) {
            statusTip = '<span class="re-review-status-tip" style="color:#2563eb;">查询进行中，并发 2 · 随机延迟 800–1500ms</span>';
        } else if (failedCount) {
            statusTip = '<span class="re-review-status-tip" style="color:#dc2626;">有 ' + failedCount + ' 条查询失败，点该条【更新】重试</span>';
        } else {
            statusTip = '<span class="re-review-status-tip" style="color:#6b7280;">待查询 ' + pendingCount + ' 条</span>';
        }
        // 重新分配次数：队列内【更新/分配】重查后由其他状态变为「已通过」的累计变化基数（同历史订单日期卡片「+x」），
        // >0 才显示保持干净数据；各状态分支右侧常驻，不随查询状态消失
        const plusCount = items.reduce((s, it) => s + (it.plus || 0), 0);
        const plusTipHtml = plusCount
            ? ' <span class="re-review-status-tip" style="color:#4f46e5;" title="该日【更新】重查后由其他状态变为「已通过」的新增单数（计入通过率分母，写回历史后即为日期卡片上的 +x）">重新分配 +' + plusCount + '</span>'
            : '';

        // 状态筛选：按队列实际存在的状态动态生成选项；筛选值失效（状态已不存在）时自动回落「全部」
        const filterTexts = [];
        items.forEach(it => {
            const m = getReviewStatusMeta(it);
            if (!filterTexts.includes(m.text)) filterTexts.push(m.text);
        });
        if (reviewFilter && !filterTexts.includes(reviewFilter)) reviewFilter = '';
        const filterOptionsHtml = ['<option value="">全部状态</option>']
            .concat(filterTexts.map(t => `<option value="${t}">${t}</option>`))
            .join('');

        const listHtml = items.map((it, idx) => {
            const meta = getReviewStatusMeta(it);
            const models = (it.models || []).join('、');
            const isQuerying = it.status === 'querying';
            const isDimmed = reviewFilter && meta.text !== reviewFilter;
            const refPart = it.result && it.result.refOrder ? '关联订单：' + it.result.refOrder + ' ｜ ' : '';
            const errPart = meta.err ? '失败原因：' + meta.err + ' ｜ ' : '';
            return `
                <div class="re-review-item${isQuerying ? ' querying' : ''}${isDimmed ? ' dimmed' : ''}" data-review-name="${encodeURIComponent(it.name || '')}" title="${errPart}${refPart}${models ? models + ' ｜ ' : ''}点击在新标签页打开该客户的后台订单">
                    <span class="re-review-item-idx">${idx + 1}</span>
                    <span class="re-review-item-name">${it.name || '未知'}</span>
                    <span class="re-review-tag ${meta.cls}"${meta.tip ? ' title="' + meta.tip + '"' : ''}>${meta.text}</span>
                    ${(it.status === 'done' && it.result && (it.result.type === 'resubmit' || it.result.type === 'manual') && it.result.firstOrderNo && !completed)
                        ? `<button class="re-review-assign" data-name="${encodeURIComponent(it.name || '')}" title="将该客户第一单分配给自己（复用自动处理的分配流程）"${(reviewRunning || it.assigning) ? ' disabled' : ''}>${it.assigning ? '分配中…' : '分配'}</button>`
                        : ''}
                    <button class="re-review-update" data-name="${encodeURIComponent(it.name || '')}"${(isQuerying || completed || reviewRunning) ? ' disabled' : ''}>更新</button>
                </div>`;
        }).join('');

        const dis = (cond) => cond ? ' disabled' : '';
        container.innerHTML = `
            <div class="re-review-toolbar">
                <div class="re-review-toolbar-info">
                    <span class="re-review-date">${dateStr}</span>
                    <span class="re-review-meta">共 ${total} 单 · 已完成 ${doneCount}/${total}</span>
                    ${statusTip}${plusTipHtml}
                </div>
                <div class="re-review-btns">
                    <select class="re-review-filter" id="re-review-filter" title="按状态筛选：未选中状态的条目淡化显示">${filterOptionsHtml}</select>
                    <button class="re-review-btn" id="re-review-start-btn"${dis(completed || reviewRunning || pendingCount === 0)}>开始查询</button>
                    <button class="re-review-btn secondary" id="re-review-stop-btn"${dis(!reviewRunning)}>停止查询</button>
                    <button class="re-review-btn secondary" id="re-review-finish-btn"${dis(completed || reviewRunning || !allDone)}>处理完毕</button>
                </div>
            </div>
            <div class="re-review-list">${listHtml}</div>`;

        // 点击条目整行：新标签页打开该客户的后台订单页（与判定查询同一姓名搜索视图）
        // 注意：所有交互必须 stopPropagation——同步 innerHTML 重渲染会让被点节点游离于 panel，
        // 冒泡到 document 时被外点监听误判为「点击面板外」导致面板自动关闭
        container.querySelectorAll('.re-review-item[data-review-name]').forEach(row => {
            row.addEventListener('click', function(e) {
                e.stopPropagation();
                if (e.target.closest('.re-review-update') || e.target.closest('.re-review-assign')) return; // 更新/分配按钮不触发跳转
                const rname = decodeURIComponent(this.getAttribute('data-review-name') || '');
                if (!rname) return;
                window.open('https://backendproenv.aixzu.com/app-pre-auth-order/index?operation_type=0&source=-1&rent_plan=-1&business_type=-1&state=-2&staff_id=&video_review_staff_id=0&sort_key=auth_time&name='
                    + encodeURIComponent(rname) + '&out_order_no=&min_create_time=&max_create_time=', '_blank');
            });
        });
        container.querySelectorAll('.re-review-assign').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                assignReviewItemByName(decodeURIComponent(this.getAttribute('data-name')));
            });
        });
        container.querySelectorAll('.re-review-update').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                updateReviewItemByName(decodeURIComponent(this.getAttribute('data-name')));
            });
        });
        // 状态筛选：切换后仅淡化未选中条目（不隐藏）；重渲染后保持筛选值
        const filterSel = document.getElementById('re-review-filter');
        if (filterSel) {
            filterSel.value = reviewFilter;
            filterSel.addEventListener('change', function(e) {
                e.stopPropagation();
                reviewFilter = this.value;
                renderReviewCenter();
            });
        }
        const startBtn = document.getElementById('re-review-start-btn');
        if (startBtn) startBtn.addEventListener('click', function(e) { e.stopPropagation(); startReviewQuery(); });
        const stopBtn = document.getElementById('re-review-stop-btn');
        if (stopBtn) stopBtn.addEventListener('click', function(e) { e.stopPropagation(); stopReviewQuery(); });
        const finishBtn = document.getElementById('re-review-finish-btn');
        if (finishBtn) finishBtn.addEventListener('click', function(e) { e.stopPropagation(); finishReviewProcess(); });

        updateReviewEnergyBar();
    }

    // 【审查此列】：将该日客户按姓名去重载入审查中心并跳转
    function loadDateIntoReview(date) {
        if (!date) return;
        if (date === getLocalTodayStr()) { showErrorToast('当日记录不支持审查'); return; }

        if (reviewQueue && !reviewQueue.completed) {
            if (reviewQueue.date !== date) {
                showErrorToast('当前队列（' + reviewQueue.date + '）未完成，先处理完再调用新的一天');
                return;
            }
            const navItem = panel.querySelector('.re-nav-item[data-page="review"]');
            if (navItem) navItem.click();
            showSuccessToast('该日队列已在审查中心');
            return;
        }
        if (reviewQueue && reviewQueue.completed && reviewQueue.date === date) {
            if (!confirm('该日已审查完毕。重新审查将重建队列并重新写回（覆盖旧结果），确定继续？')) return;
            // 确认后走下方载入流程，覆盖旧队列
        }

        getAllHistoryRecords().then(records => {
            const dayRecords = records.filter(r => r.date === date);
            if (!dayRecords.length) { showErrorToast('该日无历史记录'); return; }
            // 同名客户只查一次，写回时覆盖该日全部同名记录
            const byName = {};
            dayRecords.forEach(r => {
                const key = r.name || '未知';
                if (!byName[key]) byName[key] = { name: key, models: [], recordIds: [], hasNoLockTag: false };
                if (r.model && !byName[key].models.includes(r.model)) byName[key].models.push(r.model);
                // 无锁 tag：判定「无锁·跳过分配」用（无锁不满足时自动处理跳过客服分配，后台客服为空）
                if (Array.isArray(r.tags) && r.tags.includes('无锁模式')) byName[key].hasNoLockTag = true;
                byName[key].recordIds.push(r.id);
            });
            const items = Object.values(byName).map(it => ({
                name: it.name,
                models: it.models,
                recordIds: it.recordIds,
                hasNoLockTag: it.hasNoLockTag,
                status: 'pending',
                result: null
            }));
            reviewQueue = { date: date, items: items, completed: false, running: false };
            saveReviewQueue();
            const navItem = panel.querySelector('.re-nav-item[data-page="review"]');
            if (navItem) navItem.click();
            else renderReviewCenter();
            showSuccessToast('已载入 ' + date + ' 共 ' + items.length + ' 位客户');
        }).catch(() => {
            showErrorToast('载入历史记录失败');
        });
    }

    // 【开始查询】：并发 2 + 每条前随机延迟 800–1500ms，从上到下推进
    async function startReviewQuery() {
        if (reviewRunning || !reviewQueue || reviewQueue.completed) return;
        if (!reviewQueue.items.some(it => it.status === 'pending')) {
            showErrorToast('没有待查询的条目');
            return;
        }
        // 同步置位防双击竞态：await 客服名期间二次点击不得再进入（否则会起 4 个 worker 超并发）
        reviewRunning = true;
        reviewAbortFlag = false;
        const staff = await ensureReviewStaffName();
        if (!staff) {
            reviewRunning = false;
            showErrorToast('未获取到客服姓名，无法判定审查结果');
            renderReviewCenter();
            return;
        }
        reviewQueue.running = true;
        saveReviewQueue();
        renderReviewCenter();

        const worker = async () => {
            while (!reviewAbortFlag && reviewQueue) {
                const item = reviewQueue.items.find(it => it.status === 'pending');
                if (!item) break;
                item.status = 'querying';
                saveReviewQueue();
                renderReviewCenter();
                await sleepReview(800 + Math.random() * 700);
                if (reviewAbortFlag) { item.status = 'pending'; saveReviewQueue(); break; }
                try {
                    const rows = await queryReviewOrderByName(item.name);
                    if (reviewAbortFlag) {
                        item.status = 'pending'; // 停止时不浪费结果位：退回待查询
                    } else {
                        item.result = judgeReviewOrder(rows, reviewStaffName, item.hasNoLockTag);
                        item.status = 'done';
                    }
                } catch (err) {
                    item.status = reviewAbortFlag ? 'pending' : 'failed';
                    item.errorMsg = (err && err.message) ? err.message : '网络错误';
                }
                saveReviewQueue();
                renderReviewCenter();
            }
        };
        await Promise.all([worker(), worker()]);
        reviewRunning = false;
        if (reviewQueue) {
            reviewQueue.running = false;
            saveReviewQueue();
        }
        renderReviewCenter();
        if (!reviewAbortFlag && reviewQueue && !reviewQueue.completed && reviewQueue.items.every(it => it.status === 'done')) {
            showSuccessToast('该日全部查询完成，可点击【处理完毕】写回结果');
        }
    }

    // 【停止查询】：停止批量推进，进度持久化，下次从断点继续
    function stopReviewQuery() {
        if (!reviewRunning) return;
        reviewAbortFlag = true;
        showSuccessToast('已停止查询，进度已记忆，下次【开始查询】从断点继续');
    }

    // 【更新】：单条重新查询判定（查询进行中禁用）
    async function updateReviewItemByName(name) {
        if (!reviewQueue || reviewQueue.completed || reviewRunning) return;
        const item = reviewQueue.items.find(it => it.name === name);
        if (!item || item.status === 'querying') return;
        item.status = 'querying';
        saveReviewQueue();
        renderReviewCenter();
        const staff = await ensureReviewStaffName();
        if (!staff) {
            item.status = 'failed';
            saveReviewQueue();
            renderReviewCenter();
            showErrorToast('未获取到客服姓名，无法判定审查结果');
            return;
        }
        await sleepReview(600 + Math.random() * 400);
        try {
            const rows = await queryReviewOrderByName(item.name);
            const prevType = item.result ? item.result.type : null;
            item.result = judgeReviewOrder(rows, reviewStaffName, item.hasNoLockTag);
            item.status = 'done';
            // 分母基数+1：更新重查后从其他状态变为「已通过」= 客户重新下单归你（新订单，历史一条记录代表两单）。
            // 仅限旧单是退的/别人的/不存在的状态；「审核中/待审核」等同单推进不 +1；已通过→已通过无变化不重复计；
            // 一旦计入只加不减（B 口径：后续再变其他状态基数保留）
            const PLUS_FROM_TYPES = ['rejected', 'resubmit', 'manual', 'notfound', 'otherpass', 'raw'];
            if (prevType && PLUS_FROM_TYPES.includes(prevType) && item.result.type === 'pass') {
                item.plus = (item.plus || 0) + 1;
                showSuccessToast('已更新：' + item.name + ' → 已通过（分母基数 +1）');
            } else {
                showSuccessToast('已更新：' + item.name + ' → ' + (item.result.text || ''));
            }
        } catch (e) {
            item.status = 'failed';
            item.errorMsg = (e && e.message) ? e.message : '网络错误';
            showErrorToast('更新失败：' + item.name + '（' + item.errorMsg + '）');
        }
        saveReviewQueue();
        renderReviewCenter();
    }

    // 【分配】：把「疑似重新下单/待人工判断」的第一单认领给自己（复用自动处理的 iframe 分配），
    // 成功后 1.5s 自动重查判定——resubmit→已通过 会自然触发分母 +1（客户重新下的单归你）
    async function assignReviewItemByName(name) {
        if (!reviewQueue || reviewQueue.completed || reviewRunning) return;
        const item = reviewQueue.items.find(it => it.name === name);
        if (!item || item.status !== 'done' || !item.result || !item.result.firstOrderNo) return;
        if (item.result.type !== 'resubmit' && item.result.type !== 'manual') return;
        const orderNo = item.result.firstOrderNo;

        const staff = await ensureReviewStaffName();
        if (!staff) {
            showErrorToast('未获取到客服姓名，无法分配');
            return;
        }
        // 全局提交互斥：主面板 4 按钮共用，分配进行中拦截其他提交（跨页面防并发）
        if (submitInProgress) {
            showErrorToast('已有提交进行中，请等待完成');
            return;
        }
        // 点击即分配：无需弹窗确认，靠 assigning 防重 + 失败 Toast 兜底
        // 分配中态：按钮禁用转「分配中…」，防止重复点击
        item.assigning = true;
        submitInProgress = true;
        saveReviewQueue();
        renderReviewCenter();

        doStaffAssign(orderNo, staff, (success) => {
            item.assigning = false;
            submitInProgress = false; // 释放互斥锁
            saveReviewQueue();
            if (!success) {
                renderReviewCenter();
                showErrorToast('分配失败：' + item.name + '（订单 ' + orderNo + '）');
                return;
            }
            showSuccessToast('分配成功，正在重新查询判定…');
            // 等待后台分配生效后自动重查；批量查询进行中时入口会静默拦截，此处提示改为手动更新
            setTimeout(() => {
                if (reviewRunning) {
                    showErrorToast('批量查询进行中，该单请稍后手动点【更新】刷新判定');
                    return;
                }
                updateReviewItemByName(item.name);
            }, 1500);
        });
    }

    // 「他人已通过」写回文案 → 配色
    function getReviewWriteBackInfo(item, confirmedMap) {
        const r = item.result || {};
        // 「他人已通过」与「待人工判断」：处理完毕时弹窗二选一（已通过/已退单），按人工选择写回；
        // 人工标记本质是自己去后台核实结果，不属于重新下单，不 +1 变化基数（plus 仅在【更新】重查路径累加）
        if (r.type === 'otherpass' || r.type === 'manual') {
            return confirmedMap[item.name] === '已通过'
                ? { text: '已通过', cls: 're-review-tag-pass' }
                : { text: '已退单', cls: 're-review-tag-rejected' };
        }
        const map = {
            pass: ['已通过', 're-review-tag-pass'],
            reviewing: ['审核中', 're-review-tag-reviewing'],
            resubmit: ['疑似重新下单', 're-review-tag-resubmit'],
            rejected: ['已退单', 're-review-tag-rejected'],
            nolockskip: ['无锁·跳过分配', 're-review-tag-nolock'],
            notfound: ['未查到', 're-review-tag-gray']
        };
        if (map[r.type]) return { text: map[r.type][0], cls: map[r.type][1] };
        if (r.type === 'raw') {
            if (r.rawState === '已买断') return { text: '已买断', cls: 're-review-tag-buyout' };
            if (r.rawState === '待审核') return { text: '待审核', cls: 're-review-tag-reviewing' };
        }
        return { text: r.text || '未知', cls: 're-review-tag-gray' };
    }

    // 「他人已通过」二选一确认弹窗（复用 re-modal 体系，挂 body）
    function showReviewConfirmModal(others, confirmedMap) {
        return new Promise(resolve => {
            let modal = document.getElementById('re-review-confirm-modal');
            if (modal) modal.remove();
            modal = document.createElement('div');
            modal.id = 're-review-confirm-modal';
            modal.className = 're-modal-overlay';
            const rowsHtml = others.map(it => {
                const sub = (it.result && it.result.type === 'manual')
                    ? '客服为空 · 待归还 · 未找到关联订单'
                    : '后台视频面审客服：' + ((it.result && it.result.otherStaff) || '未知');
                return `
                <div class="re-review-confirm-row">
                    <div class="re-review-confirm-who">
                        <span class="re-review-confirm-name">${it.name || '未知'}</span>
                        <span class="re-review-confirm-sub">${sub}</span>
                    </div>
                    <div class="re-review-confirm-opts" data-name="${encodeURIComponent(it.name || '')}">
                        <button class="re-review-opt" data-choice="已通过">已通过</button>
                        <button class="re-review-opt" data-choice="已退单">已退单</button>
                    </div>
                </div>`;
            }).join('');
            modal.innerHTML = `
                <div class="re-modal" style="width: 360px;">
                    <div class="re-modal-header">
                        <span class="re-modal-title">确认最终状态</span>
                    </div>
                    <div class="re-modal-body" style="padding: 16px 20px;">
                        <div style="font-size:12px;color:#6b7280;margin-bottom:12px;line-height:1.6;">检测到 ${others.length} 条需人工确认的订单（他人已通过 / 待人工判断），写回历史前请逐条确认最终状态：</div>
                        <div style="display:flex;flex-direction:column;gap:8px;">${rowsHtml}</div>
                        <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px;">
                            <button class="re-contact-btn" id="re-review-confirm-cancel">取消</button>
                            <button class="re-contact-btn" id="re-review-confirm-ok" style="background:#3b82f6;color:#fff;border-color:#3b82f6;" disabled>确认写回</button>
                        </div>
                    </div>
                </div>`;
            document.body.appendChild(modal);
            modal.classList.add('re-modal-visible');

            const closeModal = (result) => {
                modal.classList.remove('re-modal-visible');
                modal.remove();
                resolve(result);
            };
            const okBtn = modal.querySelector('#re-review-confirm-ok');
            const refreshOk = () => {
                const allSel = others.every(it => confirmedMap[it.name]);
                okBtn.disabled = !allSel;
            };
            modal.querySelectorAll('.re-review-confirm-opts').forEach(opts => {
                opts.querySelectorAll('.re-review-opt').forEach(btn => {
                    btn.addEventListener('click', function() {
                        const cname = decodeURIComponent(opts.getAttribute('data-name'));
                        confirmedMap[cname] = this.getAttribute('data-choice');
                        opts.querySelectorAll('.re-review-opt').forEach(b => b.classList.remove('sel-pass', 'sel-fail'));
                        this.classList.add(this.getAttribute('data-choice') === '已通过' ? 'sel-pass' : 'sel-fail');
                        refreshOk();
                    });
                });
            });
            // 点姓名/副标题区域跳转后台搜索该客户（与审查中心条目行跳转同源）
            modal.querySelectorAll('.re-review-confirm-who').forEach(who => {
                who.style.cursor = 'pointer';
                who.title = '点击新标签页搜索该客户后台订单';
                who.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const cname = decodeURIComponent(this.closest('.re-review-confirm-row').querySelector('.re-review-confirm-opts').getAttribute('data-name'));
                    if (!cname) return;
                    window.open('https://backendproenv.aixzu.com/app-pre-auth-order/index?operation_type=0&source=-1&rent_plan=-1&business_type=-1&state=-2&staff_id=&video_review_staff_id=0&sort_key=auth_time&name='
                        + encodeURIComponent(cname) + '&out_order_no=&min_create_time=&max_create_time=', '_blank');
                });
            });
            // 弹窗按钮同样 stopPropagation：closeModal 会 remove 弹窗节点，外点白名单随之失效
            modal.querySelector('#re-review-confirm-cancel').addEventListener('click', (e) => { e.stopPropagation(); closeModal(false); });
            okBtn.addEventListener('click', (e) => { e.stopPropagation(); if (!okBtn.disabled) closeModal(true); });
        });
    }

    // 【处理完毕】：全部出结果后，把最终状态写回该日历史记录对应客户（他人通过先二选一）
    let reviewFinishing = false;
    async function finishReviewProcess() {
        if (!reviewQueue || reviewQueue.completed || reviewRunning || reviewFinishing) return;
        const unfinished = reviewQueue.items.filter(it => it.status !== 'done');
        if (unfinished.length) {
            showErrorToast('还有 ' + unfinished.length + ' 条未处理完毕，全部出结果后才能写回');
            return;
        }
        // 「他人已通过」+「待人工判断」均需处理完毕时人工二选一（已通过/已退单）后才写回
        const others = reviewQueue.items.filter(it => it.result && (it.result.type === 'otherpass' || it.result.type === 'manual'));
        const confirmedMap = {};
        if (others.length) {
            const ok = await showReviewConfirmModal(others, confirmedMap);
            if (!ok) return;
        }
        // 写回循环为 async 挂起段：同步置位防二次点击重复写回
        reviewFinishing = true;
        let writeCount = 0;
        try {
            for (const item of reviewQueue.items) {
                const info = getReviewWriteBackInfo(item, confirmedMap);
                // reviewPlus：更新重查变为「已通过」累计的 +1 变化基数（分母加成，只加不减）。
                // 审查中心按「姓名」聚合，同一客户同日可能对应多条记录（多店/多单）：
                // +1 只记到第一条，否则分母会被放大成「记录数 × 1」，通过率被稀释。
                let plusAssigned = false;
                for (const rid of (item.recordIds || [])) {
                    try {
                        const plus = (!plusAssigned && item.plus) ? item.plus : 0;
                        await updateHistoryRecordFields(rid, { reviewStatus: info.text, reviewStatusCls: info.cls, reviewPlus: plus });
                        if (plus) plusAssigned = true;
                        writeCount++;
                    } catch (e) {}
                }
            }
        } finally {
            reviewFinishing = false;
        }
        reviewQueue.completed = true;
        reviewQueue.running = false;
        saveReviewQueue();
        renderReviewCenter();
        const searchInput = document.getElementById('re-history-search');
        renderHistoryRecords(searchInput ? searchInput.value.trim() : '');
        showSuccessToast('已写回 ' + writeCount + ' 条审查结果到历史订单');
    }

    const SELECT_OPTIONS_DB_NAME = 'ReSystemSelectOptionsDB';
    const SELECT_OPTIONS_STORE_NAME = 'options';
    let selectOptionsDb = null;

    function openSelectOptionsDB() {
        return new Promise((resolve, reject) => {
            if (selectOptionsDb) {
                resolve(selectOptionsDb);
                return;
            }
            const request = indexedDB.open(SELECT_OPTIONS_DB_NAME, 1);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                selectOptionsDb = request.result;
                resolve(selectOptionsDb);
            };
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(SELECT_OPTIONS_STORE_NAME)) {
                    db.createObjectStore(SELECT_OPTIONS_STORE_NAME, { keyPath: 'id' });
                }
            };
        });
    }

    function getSelectOptions(selectId) {
        return new Promise((resolve, reject) => {
            openSelectOptionsDB().then(db => {
                const transaction = db.transaction(SELECT_OPTIONS_STORE_NAME, 'readonly');
                const store = transaction.objectStore(SELECT_OPTIONS_STORE_NAME);
                const request = store.get(selectId);
                request.onsuccess = () => resolve(request.result ? request.result.options : []);
                request.onerror = () => reject(request.error);
            }).catch(reject);
        });
    }

    function saveSelectOptions(selectId, options) {
        return new Promise((resolve, reject) => {
            openSelectOptionsDB().then(db => {
                const transaction = db.transaction(SELECT_OPTIONS_STORE_NAME, 'readwrite');
                const store = transaction.objectStore(SELECT_OPTIONS_STORE_NAME);
                const request = store.put({ id: selectId, options: options });
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            }).catch(reject);
        });
    }

    let manageModal = null;

    function initManageModal() {
        if (document.getElementById('re-select-manage-modal')) return;

        manageModal = document.createElement('div');
        manageModal.id = 're-select-manage-modal';
        manageModal.className = 're-select-manage-modal';
        manageModal.innerHTML = `
            <div class="re-select-manage-content">
                <div class="re-select-manage-title" id="re-manage-title">管理选项</div>
                <div class="re-select-manage-list" id="re-manage-list"></div>
                <div class="re-select-manage-add">
                    <input type="text" id="re-manage-new-option" placeholder="输入新选项">
                    <button class="re-select-manage-add-btn" id="re-manage-add-btn">添加</button>
                </div>
                <div class="re-select-manage-footer">
                    <button class="re-select-manage-close" id="re-manage-close">关闭</button>
                </div>
            </div>
        `;
        document.body.appendChild(manageModal);

        manageModal.addEventListener('click', function(e) {
            if (e.target === manageModal) {
                manageModal.classList.remove('show');
            }
        });

        document.getElementById('re-manage-close').addEventListener('click', function() {
            manageModal.classList.remove('show');
        });

        document.getElementById('re-manage-add-btn').addEventListener('click', function() {
            const input = document.getElementById('re-manage-new-option');
            const newValue = input.value.trim();
            if (newValue && manageModal.currentSelectId) {
                addNewOption(manageModal.currentSelectId, newValue);
                input.value = '';
            }
        });

        document.getElementById('re-manage-new-option').addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                document.getElementById('re-manage-add-btn').click();
            }
        });
    }

    function showManageModal(selectId) {
        const select = document.getElementById(selectId);
        if (!select || !manageModal) return;

        manageModal.currentSelectId = selectId;

        const selectLabels = {
            're-old-device-type': '旧机选项',
            're-salary-type': '薪资类型',
            're-work-proof': '工作证明',
            're-order-result': '审核结果',
            're-expand-order-result': '拓展结果',
            're-handle-method': '办理方式',
            're-expand-type': '拓展类型'
        };

        document.getElementById('re-manage-title').textContent = `管理${selectLabels[selectId] || '选项'}`;

        renderManageList(selectId);
        manageModal.classList.add('show');
    }

    function renderManageList(selectId) {
        const select = document.getElementById(selectId);
        const listEl = document.getElementById('re-manage-list');

        if (!select || !listEl) return;

        let html = '';
        Array.from(select.options).forEach((opt, idx) => {
            const isCustom = opt.getAttribute('data-custom') === 'true';
            html += `
                <div class="re-select-manage-item ${isCustom ? 'custom' : ''}" data-idx="${idx}">
                    <span class="re-select-manage-item-text">${opt.textContent}${isCustom ? ' (自定义)' : ''}</span>
                    ${isCustom ? `<button class="re-select-manage-item-delete" data-select-id="${selectId}" data-value="${opt.value}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>` : ''}
                </div>
            `;
        });
        listEl.innerHTML = html;

        listEl.querySelectorAll('.re-select-manage-item-delete').forEach(btn => {
            btn.addEventListener('click', function() {
                const selectId = this.getAttribute('data-select-id');
                const value = this.getAttribute('data-value');
                deleteOption(selectId, value);
            });
        });
    }

    function addNewOption(selectId, value) {
        const select = document.getElementById(selectId);
        if (!select) return;

        const exists = Array.from(select.options).some(opt => opt.textContent === value);
        if (!exists) {
            const option = document.createElement('option');
            option.textContent = value;
            option.setAttribute('data-custom', 'true');
            select.appendChild(option);

            const customOptions = Array.from(select.options)
                .filter(opt => opt.getAttribute('data-custom') === 'true')
                .map(opt => opt.textContent);
            saveSelectOptions(selectId, customOptions).catch(err => {
            });

            renderManageList(selectId);
        }
    }

    function deleteOption(selectId, value) {
        const select = document.getElementById(selectId);
        if (!select) return;

        const optionToRemove = Array.from(select.options).find(opt => opt.value === value);
        if (optionToRemove) {
            optionToRemove.remove();

            const customOptions = Array.from(select.options)
                .filter(opt => opt.getAttribute('data-custom') === 'true')
                .map(opt => opt.textContent);
            saveSelectOptions(selectId, customOptions).catch(err => {
            });

            renderManageList(selectId);
        }
    }

    const MULTI_SELECT_OPTIONS_DB = 'ReSystemMultiSelectDB';
    const MULTI_SELECT_STORE = 'options';
    let multiSelectDb = null;

    function openMultiSelectDB() {
        return new Promise((resolve, reject) => {
            if (multiSelectDb) {
                resolve(multiSelectDb);
                return;
            }
            const request = indexedDB.open(MULTI_SELECT_OPTIONS_DB, 1);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                multiSelectDb = request.result;
                resolve(multiSelectDb);
            };
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(MULTI_SELECT_STORE)) {
                    db.createObjectStore(MULTI_SELECT_STORE, { keyPath: 'id' });
                }
            };
        });
    }

    function getMultiSelectOptions(id) {
        return new Promise((resolve, reject) => {
            openMultiSelectDB().then(db => {
                const transaction = db.transaction(MULTI_SELECT_STORE, 'readonly');
                const store = transaction.objectStore(MULTI_SELECT_STORE);
                const request = store.get(id);
                request.onsuccess = () => resolve(request.result ? request.result.options : []);
                request.onerror = () => reject(request.error);
            }).catch(reject);
        });
    }

    function saveMultiSelectOptions(id, options) {
        return new Promise((resolve, reject) => {
            openMultiSelectDB().then(db => {
                const transaction = db.transaction(MULTI_SELECT_STORE, 'readwrite');
                const store = transaction.objectStore(MULTI_SELECT_STORE);
                const request = store.put({ id: id, options: options });
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            }).catch(reject);
        });
    }

    // 多选下拉实例注册表：id → 挂在 body 上的宽下拉面板（fixed 定位，避开面板 transform 祖先）
    const multiSelectDrops = {};

    function initMultiSelect() {
        const multiSelects = document.querySelectorAll('.re-multi-select');

        function positionDropdown(multiSelect, dd) {
            const header = multiSelect.querySelector('.re-multi-select-header');
            if (!header) return;
            const rect = header.getBoundingClientRect();
            const w = dd.offsetWidth || 560;
            const h = dd.offsetHeight || 200;
            let left = rect.left;
            let top = rect.bottom + 6;
            if (left + w > window.innerWidth - 8) {
                left = Math.max(8, window.innerWidth - 8 - w);
            }
            if (top + h > window.innerHeight - 8) {
                top = Math.max(8, rect.top - 6 - h);
            }
            dd.style.left = left + 'px';
            dd.style.top = top + 'px';
        }

        multiSelects.forEach(multiSelect => {
            const header = multiSelect.querySelector('.re-multi-select-header');
            const textEl = multiSelect.querySelector('.re-multi-select-text');
            const multiSelectId = multiSelect.id;

            const defaultOptions = ['有近三个月证明', '无证明', '有社保', '有公积金'];

            // 宽下拉面板：挂 body，fixed 定位由 JS 计算
            const dd = document.createElement('div');
            dd.className = 're-multi-select-dropdown';
            dd.dataset.owner = multiSelectId;
            dd.innerHTML = `
                <div class="re-multi-select-items"></div>
                <div class="re-multi-select-foot">
                    <span class="re-multi-select-count">已选 0 项</span>
                    <button type="button" class="re-multi-select-foot-btn clear" title="清空已选">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                        <span>清空</span>
                    </button>
                    <button type="button" class="re-multi-select-foot-btn manage" title="管理选项">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="3"></circle>
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                        </svg>
                        <span>管理选项</span>
                    </button>
                </div>
            `;
            document.body.appendChild(dd);
            multiSelectDrops[multiSelectId] = dd;

            const itemsContainer = dd.querySelector('.re-multi-select-items');
            const countEl = dd.querySelector('.re-multi-select-count');
            const clearBtn = dd.querySelector('.re-multi-select-foot-btn.clear');
            const manageBtn = dd.querySelector('.re-multi-select-foot-btn.manage');

            function renderOptions(options) {
                // 重渲染时保留已勾选状态（管理选项增删后不丢选择）
                const prevChecked = new Set(
                    Array.from(dd.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value)
                );
                itemsContainer.innerHTML = '';
                options.forEach(opt => {
                    const label = document.createElement('label');
                    label.className = 're-multi-select-item';
                    label.innerHTML = `
                        <input type="checkbox" value="${opt}">
                        <span class="re-multi-select-box">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                        </span>
                        <span class="re-multi-select-item-text">${opt}</span>
                    `;
                    const input = label.querySelector('input');
                    input.checked = prevChecked.has(opt);
                    if (input.checked) label.classList.add('sel');
                    input.addEventListener('change', function() {
                        label.classList.toggle('sel', this.checked);
                        updateText();
                        if (typeof updateRiskPreview === 'function') {
                            updateRiskPreview();
                        }
                    });
                    itemsContainer.appendChild(label);
                });
            }

            function updateText() {
                const checkboxes = dd.querySelectorAll('input[type="checkbox"]:checked');
                const selected = Array.from(checkboxes).map(cb => cb.value);
                countEl.textContent = `已选 ${selected.length} 项`;
                if (selected.length === 0) {
                    textEl.textContent = '选择证明';
                    textEl.removeAttribute('title');
                } else {
                    textEl.textContent = selected.join('、');
                    textEl.title = selected.join('、');
                }
            }

            getMultiSelectOptions(multiSelectId).then(savedOptions => {
                const options = savedOptions.length > 0 ? savedOptions : defaultOptions;
                renderOptions(options);
                updateText();
            }).catch(err => {
                renderOptions(defaultOptions);
                updateText();
            });

            function closeDropdown() {
                multiSelect.classList.remove('open');
                dd.classList.remove('open');
            }

            header.addEventListener('click', function(e) {
                e.stopPropagation();
                // 先关掉其他实例
                Object.keys(multiSelectDrops).forEach(key => {
                    if (key !== multiSelectId) {
                        const other = document.getElementById(key);
                        if (other) other.classList.remove('open');
                        multiSelectDrops[key].classList.remove('open');
                    }
                });
                const willOpen = !dd.classList.contains('open');
                multiSelect.classList.toggle('open', willOpen);
                dd.classList.toggle('open', willOpen);
                if (willOpen) {
                    positionDropdown(multiSelect, dd);
                }
            });

            if (clearBtn) {
                clearBtn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    dd.querySelectorAll('input[type="checkbox"]').forEach(cb => { cb.checked = false; });
                    dd.querySelectorAll('.re-multi-select-item.sel').forEach(item => item.classList.remove('sel'));
                    updateText();
                    if (typeof updateRiskPreview === 'function') {
                        updateRiskPreview();
                    }
                });
            }

            if (manageBtn) {
                manageBtn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    closeDropdown();
                    showMultiSelectManageModal(multiSelectId, defaultOptions, renderOptions);
                });
            }
        });

        document.addEventListener('click', function(e) {
            if (!e.target.closest('.re-multi-select') && !e.target.closest('.re-multi-select-dropdown')) {
                document.querySelectorAll('.re-multi-select.open').forEach(el => el.classList.remove('open'));
                document.querySelectorAll('.re-multi-select-dropdown.open').forEach(el => el.classList.remove('open'));
            }
        });

        // Esc 关闭所有下拉
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                document.querySelectorAll('.re-multi-select.open').forEach(el => el.classList.remove('open'));
                document.querySelectorAll('.re-multi-select-dropdown.open').forEach(el => el.classList.remove('open'));
            }
        });

        // 任意容器滚动时重新定位打开的下拉
        document.addEventListener('scroll', function() {
            document.querySelectorAll('.re-multi-select-dropdown.open').forEach(ddEl => {
                const owner = document.getElementById(ddEl.dataset.owner);
                if (owner) positionDropdown(owner, ddEl);
            });
        }, true);
    }

    function showMultiSelectManageModal(multiSelectId, defaultOptions, renderCallback) {
        let manageModal = document.getElementById('re-multi-select-manage-modal');
        if (!manageModal) {
            manageModal = document.createElement('div');
            manageModal.id = 're-multi-select-manage-modal';
            manageModal.className = 're-msmanage-modal';
            manageModal.innerHTML = `
                <div class="re-msmanage-content">
                    <div class="re-msmanage-head">
                        <span class="re-msmanage-title">管理工作证明选项</span>
                        <span class="re-msmanage-count">0 项</span>
                        <button type="button" class="re-msmanage-close" title="关闭">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>
                    <div class="re-msmanage-add">
                        <input type="text" class="re-msmanage-input" placeholder="输入新选项，多个用顿号分隔">
                        <button type="button" class="re-msmanage-addbtn">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                            添加
                        </button>
                    </div>
                    <div class="re-msmanage-hint">支持批量添加：一次输入多个选项，用「、」或「,」分隔</div>
                    <div class="re-msmanage-list" id="re-multi-select-manage-list"></div>
                    <div class="re-msmanage-foot">
                        <span class="re-msmanage-note">拖动 ⠿ 调整顺序（影响下拉展示顺序）</span>
                        <button type="button" class="re-msmanage-reset">恢复默认选项</button>
                    </div>
                </div>
            `;
            document.body.appendChild(manageModal);

            manageModal.querySelector('.re-msmanage-close').addEventListener('click', function() {
                manageModal.classList.remove('show');
            });

            manageModal.addEventListener('click', function(e) {
                if (e.target === manageModal) {
                    manageModal.classList.remove('show');
                }
            });

            document.addEventListener('keydown', function(e) {
                if (e.key === 'Escape') {
                    manageModal.classList.remove('show');
                }
            });
        }

        const countEl = manageModal.querySelector('.re-msmanage-count');

        function renderManageList(options) {
            const listEl = manageModal.querySelector('#re-multi-select-manage-list');
            const GRIP_SVG = `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"></circle><circle cx="15" cy="6" r="1.6"></circle><circle cx="9" cy="12" r="1.6"></circle><circle cx="15" cy="12" r="1.6"></circle><circle cx="9" cy="18" r="1.6"></circle><circle cx="15" cy="18" r="1.6"></circle></svg>`;
            const TRASH_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`;
            const LOCK_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`;
            let html = '';
            options.forEach((opt, idx) => {
                const isDefault = defaultOptions.includes(opt);
                html += `
                    <div class="re-msmanage-item ${isDefault ? '' : 'custom'}" draggable="true">
                        <span class="re-msmanage-grip">${GRIP_SVG}</span>
                        <span class="re-msmanage-num">${idx + 1}</span>
                        <span class="re-msmanage-text">${opt}</span>
                        ${isDefault ? `
                            <span class="re-msmanage-tag def">默认</span>
                            <span class="re-msmanage-lock" title="默认选项不可删除">${LOCK_SVG}</span>
                        ` : `
                            <span class="re-msmanage-tag cus">自定义</span>
                            <button type="button" class="re-msmanage-del" data-value="${opt}" title="删除">${TRASH_SVG}</button>
                        `}
                    </div>
                `;
            });
            listEl.innerHTML = html;
            countEl.textContent = options.length + ' 项';

            listEl.querySelectorAll('.re-msmanage-del').forEach(btn => {
                btn.addEventListener('click', function() {
                    const value = this.getAttribute('data-value');
                    getMultiSelectOptions(multiSelectId).then(savedOptions => {
                        const options = savedOptions.length > 0 ? savedOptions : [...defaultOptions];
                        const newOptions = options.filter(opt => opt !== value);
                        saveMultiSelectOptions(multiSelectId, newOptions).then(() => {
                            renderManageList(newOptions);
                            renderCallback(newOptions);
                        });
                    });
                });
            });

            let draggedItem = null;
            listEl.querySelectorAll('.re-msmanage-item').forEach(item => {
                item.addEventListener('dragstart', function(e) {
                    draggedItem = this;
                    this.classList.add('dragging');
                    e.dataTransfer.effectAllowed = 'move';
                });

                item.addEventListener('dragend', function() {
                    this.classList.remove('dragging');
                    listEl.querySelectorAll('.re-msmanage-item').forEach(i => {
                        i.classList.remove('drag-over');
                    });
                });

                item.addEventListener('dragover', function(e) {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (this !== draggedItem) {
                        this.classList.add('drag-over');
                    }
                });

                item.addEventListener('dragleave', function() {
                    this.classList.remove('drag-over');
                });

                item.addEventListener('drop', function(e) {
                    e.preventDefault();
                    this.classList.remove('drag-over');

                    if (this !== draggedItem) {
                        const allItems = Array.from(listEl.querySelectorAll('.re-msmanage-item'));
                        const fromIdx = allItems.indexOf(draggedItem);
                        const toIdx = allItems.indexOf(this);

                        getMultiSelectOptions(multiSelectId).then(savedOptions => {
                            const opts = savedOptions.length > 0 ? savedOptions : [...defaultOptions];
                            const [movedItem] = opts.splice(fromIdx, 1);
                            opts.splice(toIdx, 0, movedItem);
                            saveMultiSelectOptions(multiSelectId, opts).then(() => {
                                renderManageList(opts);
                                renderCallback(opts);
                            });
                        });
                    }
                });
            });
        }

        const addInput = manageModal.querySelector('.re-msmanage-input');
        const addBtn = manageModal.querySelector('.re-msmanage-addbtn');
        const resetBtn = manageModal.querySelector('.re-msmanage-reset');

        addInput.value = '';

        // 批量添加：顿号/逗号分隔，重复项自动跳过
        addBtn.onclick = function() {
            const raw = addInput.value.trim();
            if (!raw) return;
            const newValues = raw.split(/[、,，]/).map(s => s.trim()).filter(Boolean);
            if (newValues.length === 0) return;
            getMultiSelectOptions(multiSelectId).then(savedOptions => {
                const options = savedOptions.length > 0 ? savedOptions : [...defaultOptions];
                let added = false;
                newValues.forEach(v => {
                    if (!options.includes(v)) {
                        options.push(v);
                        added = true;
                    }
                });
                if (added) {
                    saveMultiSelectOptions(multiSelectId, options).then(() => {
                        renderManageList(options);
                        renderCallback(options);
                    });
                }
                addInput.value = '';
            });
        };

        addInput.onkeydown = function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                addBtn.click();
            }
        };

        // 恢复默认选项：一键还原四个预设项
        resetBtn.onclick = function() {
            const defaults = [...defaultOptions];
            saveMultiSelectOptions(multiSelectId, defaults).then(() => {
                renderManageList(defaults);
                renderCallback(defaults);
            });
        };

        getMultiSelectOptions(multiSelectId).then(savedOptions => {
            const options = savedOptions.length > 0 ? savedOptions : [...defaultOptions];
            renderManageList(options);
        });

        manageModal.classList.add('show');
    }

    function getMultiSelectValues(id) {
        const multiSelect = document.getElementById(id);
        if (!multiSelect) return [];

        // 下拉面板挂载在 body 上（注册表索引），勾选状态从那里读取
        const root = multiSelectDrops[id] || multiSelect;
        const checkboxes = root.querySelectorAll('.re-multi-select-items input[type="checkbox"]:checked');
        return Array.from(checkboxes).map(cb => cb.value);
    }

    function initEditableSelects() {
        const editableSelectIds = [
            're-old-device-type',
            're-salary-type',
            're-order-result',
            're-expand-order-result',
            're-handle-method',
            're-expand-type'
        ];

        if (document.querySelector('.re-select-editable-wrapper')) {
            return;
        }

        initManageModal();
        initMultiSelect();

        editableSelectIds.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (!select) return;

            const wrapper = document.createElement('div');
            wrapper.className = 're-select-editable-wrapper';
            wrapper.setAttribute('data-select-id', selectId);

            select.parentNode.insertBefore(wrapper, select);
            wrapper.appendChild(select);

            const dropdown = document.createElement('div');
            dropdown.className = 're-select-dropdown';
            wrapper.appendChild(dropdown);

            getSelectOptions(selectId).then(savedOptions => {
                savedOptions.forEach(optionText => {
                    const option = document.createElement('option');
                    option.textContent = optionText;
                    option.setAttribute('data-custom', 'true');
                    select.appendChild(option);
                });
            }).catch(err => {
            });

            function renderDropdown() {
                const currentValue = select.value;
                let itemsHtml = '';

                Array.from(select.options).forEach((opt, idx) => {
                    const isCustom = opt.getAttribute('data-custom') === 'true';
                    const selected = opt.value === currentValue ? 'selected' : '';
                    itemsHtml += `<div class="re-select-dropdown-item ${selected} ${isCustom ? 'custom' : ''}" data-value="${opt.value}">${opt.textContent}</div>`;
                });

                itemsHtml += `
                    <div class="re-select-dropdown-manage" data-select-id="${selectId}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="3"></circle>
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                        </svg>
                        管理选项
                    </div>
                `;

                dropdown.innerHTML = itemsHtml;
            }

            select.addEventListener('mousedown', function(e) {
                e.preventDefault();
                renderDropdown();
                dropdown.classList.toggle('show');
            });

            select.addEventListener('focus', function() {
                renderDropdown();
                dropdown.classList.add('show');
            });

            dropdown.addEventListener('click', function(e) {
                const item = e.target.closest('.re-select-dropdown-item');
                const manageBtn = e.target.closest('.re-select-dropdown-manage');

                if (item) {
                    select.value = item.getAttribute('data-value');
                    dropdown.classList.remove('show');
                    select.dispatchEvent(new Event('change'));
                } else if (manageBtn) {
                    dropdown.classList.remove('show');
                    showManageModal(selectId);
                }
            });

            document.addEventListener('click', function(e) {
                if (!wrapper.contains(e.target)) {
                    dropdown.classList.remove('show');
                }
            });
        });
    }

    function showStaffInputModal() {
        const modal = document.getElementById('re-staff-input-modal');
        const input = document.getElementById('re-staff-input');
        const cancelBtn = document.getElementById('re-staff-cancel');
        const confirmBtn = document.getElementById('re-staff-confirm');

        if (modal && input && cancelBtn && confirmBtn) {
            modal.classList.add('re-modal-visible');
            input.value = '';
            input.focus();

            getStaffName().then(currentName => {
                if (currentName) {
                    input.value = currentName;
                    input.setSelectionRange(currentName.length, currentName.length);
                }
            }).catch(() => {});

            const handleConfirm = () => {
                const name = input.value.trim();
                if (name) {
                    setStaffName(name).then(() => {
                        const staffNameEl = document.getElementById('re-staff-name');
                        if (staffNameEl) {
                            staffNameEl.textContent = name;
                        }
                        updateStaffNameDesc(name);
                        modal.classList.remove('re-modal-visible');
                    }).catch(() => {
                        alert('保存姓名失败，请重试');
                    });
                }
            };

            const handleCancel = () => {
                modal.classList.remove('re-modal-visible');
            };

            confirmBtn.onclick = handleConfirm;
            cancelBtn.onclick = handleCancel;

            input.onkeydown = (e) => {
                if (e.key === 'Enter') {
                    handleConfirm();
                } else if (e.key === 'Escape') {
                    handleCancel();
                }
            };
        }
    }

    function updateStaffNameDesc(name) {
        const staffDesc = document.getElementById('re-setting-staff-desc');
        if (staffDesc) {
            staffDesc.textContent = name ? '当前：' + name : '当前：未设置';
        }
    }

    function initStaffName() {
        const staffNameEl = document.getElementById('re-staff-name');
        if (cachedStaffName && staffNameEl) {
            staffNameEl.textContent = cachedStaffName;
            updateStaffNameDesc(cachedStaffName);
        }
        const shouldPrompt = () => panel && !panel.classList.contains('re-panel-hidden');
        getStaffName().then(name => {
            cachedStaffName = name || '';
            const el = document.getElementById('re-staff-name');
            if (name) {
                if (el) {
                    el.textContent = name;
                }
                updateStaffNameDesc(name);
            } else {
                if (el) {
                    el.textContent = '';
                }
                updateStaffNameDesc('');
                if (shouldPrompt()) {
                    showStaffInputModal();
                }
            }
        }).catch(err => {
            const el = document.getElementById('re-staff-name');
            if (el) {
                el.textContent = '';
            }
            updateStaffNameDesc('');
            if (shouldPrompt()) {
                showStaffInputModal();
            }
        });
    }

    let isDragging = false;
    let isResizing = false;
    let justFinishedInteraction = false;
    let dragStartX, dragStartY;
    let panelStartX, panelStartY;

    function openLayerLink(linkEl) {
        const panel = document.getElementById('re-system-panel');
        if (panel) panel.style.zIndex = '100';
        justFinishedInteraction = true;
        linkEl.setAttribute('data-width', '700');
        linkEl.click();
        const restoreZ = setInterval(() => {
            if (!document.querySelector('.layui-layer')) {
                if (panel) panel.style.zIndex = '';
                clearInterval(restoreZ);
            }
        }, 500);
    }

    function savePanelPosition() {
        const rect = panel.getBoundingClientRect();
        GM_setValue('re_panel_left', rect.left);
        GM_setValue('re_panel_top', rect.top);
        GM_setValue('re_panel_width', rect.width);
        GM_setValue('re_panel_height', rect.height);
    }

    function restorePanelPosition() {
        const savedLeft = GM_getValue('re_panel_left', null);
        const savedTop = GM_getValue('re_panel_top', null);
        const savedWidth = GM_getValue('re_panel_width', null);
        const savedHeight = GM_getValue('re_panel_height', null);

        if (savedWidth && savedHeight) {
            panel.style.width = `${savedWidth}px`;
            panel.style.height = `${savedHeight}px`;
        }

        if (savedLeft !== null && savedTop !== null) {
            // 位置夹取：换显示器/缩小窗口后，旧坐标可能把面板放到屏幕外，
            // 此时连 Alt+C 都点不到。保证左上角至少留 100px 在可视区内。
            const MIN_VISIBLE = 100;
            const maxLeft = Math.max(0, window.innerWidth - MIN_VISIBLE);
            const maxTop = Math.max(0, window.innerHeight - MIN_VISIBLE);
            const left = Math.min(Math.max(0, Number(savedLeft) || 0), maxLeft);
            const top = Math.min(Math.max(0, Number(savedTop) || 0), maxTop);
            panel.style.left = `${left}px`;
            panel.style.top = `${top}px`;
            panel.style.transform = 'none';
        }
    }

    restorePanelPosition();

    const confirmModal = document.getElementById('re-confirm-modal');
    const confirmOkBtn = document.getElementById('re-confirm-ok');
    const confirmCancelBtn = document.getElementById('re-confirm-cancel');
    let pendingShowPanel = false;
    let currentOrderRow = document.querySelector('#table tbody tr');
    let autoAgeEnabled = false;
    let autoFetchEnabled = false;
    let autoContactQueryEnabled = false;
    let preventRefreshEnabled = false;
    let autoRefreshEnabled = true;
    let autoRoundEnabled = false;
    let lowPerfEnabled = false;
    // 提交互斥锁：客服分配/客服备注/风控备注/自动处理 4 按钮共用，进行中拦截二次点击避免并发重复提交
    let submitInProgress = false;
    // 等待芝麻分异步提交完成（runZhimaSubmit 为回调式，用 zhimaSubmitting 标志轮询）
    function waitZhimaDone() {
        return new Promise(resolve => {
            const check = () => { if (!zhimaSubmitting) resolve(); else setTimeout(check, 200); };
            check();
        });
    }

    const lazyInit = {
        appearance: false,
        history: false,
        analysis: false,
        analysisEvents: false
    };

    function loadAutoAgeSetting() {
        const saved = localStorage.getItem(CONFIG.STORAGE.autoAgeKey);
        autoAgeEnabled = saved === 'true';
        const autoAgeCheckbox = document.getElementById('re-setting-auto-age');
        if (autoAgeCheckbox) {
            autoAgeCheckbox.checked = autoAgeEnabled;
        }
    }

    function saveAutoAgeSetting(enabled) {
        localStorage.setItem(CONFIG.STORAGE.autoAgeKey, enabled.toString());
        autoAgeEnabled = enabled;
    }

    function loadAutoFetchSetting() {
        const saved = localStorage.getItem(CONFIG.STORAGE.autoFetchKey);
        autoFetchEnabled = saved === 'true';
        const autoFetchCheckbox = document.getElementById('re-setting-auto-fetch');
        if (autoFetchCheckbox) {
            autoFetchCheckbox.checked = autoFetchEnabled;
        }
    }

    function saveAutoFetchSetting(enabled) {
        localStorage.setItem(CONFIG.STORAGE.autoFetchKey, enabled.toString());
        autoFetchEnabled = enabled;
    }

    function loadAutoContactQuerySetting() {
        const saved = localStorage.getItem(CONFIG.STORAGE.autoContactQueryKey);
        autoContactQueryEnabled = saved === 'true';
        const autoContactQueryCheckbox = document.getElementById('re-setting-auto-contact-query');
        if (autoContactQueryCheckbox) {
            autoContactQueryCheckbox.checked = autoContactQueryEnabled;
        }
    }

    function saveAutoContactQuerySetting(enabled) {
        localStorage.setItem(CONFIG.STORAGE.autoContactQueryKey, enabled.toString());
        autoContactQueryEnabled = enabled;
    }

    function loadPreventRefreshSetting() {
        const saved = localStorage.getItem(CONFIG.STORAGE.preventRefreshKey);
        preventRefreshEnabled = saved === 'true';
        const preventRefreshCheckbox = document.getElementById('re-setting-prevent-refresh');
        if (preventRefreshCheckbox) {
            preventRefreshCheckbox.checked = preventRefreshEnabled;
        }
    }

    function savePreventRefreshSetting(enabled) {
        localStorage.setItem(CONFIG.STORAGE.preventRefreshKey, enabled.toString());
        preventRefreshEnabled = enabled;
    }

    function loadAutoRefreshSetting() {
        const saved = localStorage.getItem(CONFIG.STORAGE.autoRefreshKey);
        autoRefreshEnabled = saved === null ? true : saved === 'true';
        const autoRefreshCheckbox = document.getElementById('re-setting-auto-refresh');
        if (autoRefreshCheckbox) {
            autoRefreshCheckbox.checked = autoRefreshEnabled;
        }
    }

    function saveAutoRefreshSetting(enabled) {
        localStorage.setItem(CONFIG.STORAGE.autoRefreshKey, enabled.toString());
        autoRefreshEnabled = enabled;
    }

    function loadAutoRoundSetting() {
        const saved = localStorage.getItem(CONFIG.STORAGE.autoRoundKey);
        autoRoundEnabled = saved === 'true';
        const autoRoundCheckbox = document.getElementById('re-setting-auto-round');
        if (autoRoundCheckbox) {
            autoRoundCheckbox.checked = autoRoundEnabled;
        }
    }

    function saveAutoRoundSetting(enabled) {
        localStorage.setItem(CONFIG.STORAGE.autoRoundKey, enabled.toString());
        autoRoundEnabled = enabled;
        showSuccessToast(enabled ? '自动取整：已开启' : '自动取整：已关闭（小数价格将弹窗确认）');
    }

    // ===== 芝麻分自动提交（风控报告系统 riskanalysis.aixzu.com）=====
    let zhimaAutoSubmitEnabled = false;
    let zhimaSubmitting = false;

    // 流水宝开关：客户是否已发送流水宝（每单重置，未开启时拦截外联功能）
    // 设置里「主面板流水宝记忆」开启时：开关状态跨订单保持（localStorage 记忆）
    let liushuiBaoMemoryEnabled = false;

    function isLiushuiBaoEnabled() {
        const checkbox = document.getElementById('re-liushui-bao');
        return !!(checkbox && checkbox.checked);
    }

    function resetLiushuiBaoSwitch() {
        // 记忆模式下不重置，状态跨订单保持
        if (liushuiBaoMemoryEnabled) return;
        const checkbox = document.getElementById('re-liushui-bao');
        if (checkbox && checkbox.checked) {
            checkbox.checked = false;
        }
    }

    function loadLiushuiBaoMemorySetting() {
        liushuiBaoMemoryEnabled = localStorage.getItem(CONFIG.STORAGE.liushuiBaoMemoryKey) === 'true';

        const memoryCheckbox = document.getElementById('re-setting-liushui-bao-memory');
        if (memoryCheckbox) {
            memoryCheckbox.checked = liushuiBaoMemoryEnabled;
            memoryCheckbox.addEventListener('change', function() {
                liushuiBaoMemoryEnabled = memoryCheckbox.checked;
                localStorage.setItem(CONFIG.STORAGE.liushuiBaoMemoryKey, liushuiBaoMemoryEnabled.toString());
                if (liushuiBaoMemoryEnabled) {
                    // 开启记忆：立即持久化当前开关状态
                    localStorage.setItem(CONFIG.STORAGE.liushuiBaoStateKey, isLiushuiBaoEnabled().toString());
                } else {
                    // 关闭记忆：清除持久化状态，开关回到每单重置
                    localStorage.removeItem(CONFIG.STORAGE.liushuiBaoStateKey);
                }
            });
        }

        // 记忆模式下恢复上次状态，否则默认关闭
        const liushuiBaoCheckbox = document.getElementById('re-liushui-bao');
        if (liushuiBaoCheckbox && liushuiBaoMemoryEnabled) {
            liushuiBaoCheckbox.checked = localStorage.getItem(CONFIG.STORAGE.liushuiBaoStateKey) === 'true';
        }

        // 开关变化时持久化（仅记忆模式）；并联动工作流预览（芝麻分节点随之出现/消失）
        if (liushuiBaoCheckbox) {
            liushuiBaoCheckbox.addEventListener('change', function() {
                if (liushuiBaoMemoryEnabled) {
                    localStorage.setItem(CONFIG.STORAGE.liushuiBaoStateKey, liushuiBaoCheckbox.checked.toString());
                }
                if (typeof renderWorkflowPreview === 'function') renderWorkflowPreview();
            });
        }
    }

    function loadZhimaAutoSubmitSetting() {
        const saved = localStorage.getItem(CONFIG.STORAGE.zhimaAutoSubmitKey);
        zhimaAutoSubmitEnabled = saved === 'true';
        const zhimaCheckbox = document.getElementById('re-setting-zhima-submit');
        if (zhimaCheckbox) {
            zhimaCheckbox.checked = zhimaAutoSubmitEnabled;
        }
    }

    function saveZhimaAutoSubmitSetting(enabled) {
        localStorage.setItem(CONFIG.STORAGE.zhimaAutoSubmitKey, enabled.toString());
        zhimaAutoSubmitEnabled = enabled;
    }

    // 解析主面板「芝麻信用」输入值，取文本中第一个数字
    function getZhimaScoreValue() {
        const text = String(document.getElementById('re-zhima-credit')?.value || '');
        const m = text.match(/\d+(?:\.\d+)?/);
        return m ? parseFloat(m[0]) : null;
    }

    // 解析「支宝资产/微信余额」输入值，取文本中第一个数字（兼容千分位逗号），未填返回 null
    function getFlowNumberValue(id) {
        const text = String(document.getElementById(id)?.value || '');
        const m = text.match(/\d[\d,]*(?:\.\d+)?/);
        return m ? parseFloat(m[0].replace(/,/g, '')) : null;
    }

    // 搜索客户风控报告：GET /api/v1/admin/reports?q={姓名}&group=finished → 取 created_at 最新一条
    function searchZhimaReport(name, callback) {
        GM_xmlhttpRequest({
            method: 'GET',
            url: 'https://riskanalysis.aixzu.com/api/v1/admin/reports?page=1&page_size=20&q=' + encodeURIComponent(name) + '&group=finished',
            headers: { 'accept': 'application/json, text/plain, */*' },
            // 不设 timeout 时 GM_xmlhttpRequest 可能永久挂起，ontimeout 永远不会触发
            timeout: 15000,
            onload: function(response) {
                try {
                    const data = JSON.parse(response.responseText);
                    const items = Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : []);
                    if (!items.length) { callback(null, null); return; }
                    // 同一客户可能有多份报告，取 created_at 最新
                    items.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
                    callback(null, items[0]);
                } catch (e) {
                    callback(e, null);
                }
            },
            onerror: function() { callback(new Error('network'), null); },
            ontimeout: function() { callback(new Error('timeout'), null); }
        });
    }

    // 提交芝麻分：PATCH /api/v1/admin/reports/{report_id}（declared_income 原值带回，不覆盖运营手填值）
    // 支宝资产/微信余额随同一请求提交（alipay_balance/wechat_balance），未填写时不带该字段、不覆盖远端已有值
    function submitZhimaScore(report, score, serviceAgent, callback) {
        // 客服姓名与芝麻分使用同一次提交的快照。
        const declaredIncome = parseFloat(String(report.declared_income ?? '0')) || 0;
        const payload = { declared_income: declaredIncome, zhima_score: score, service_agent: serviceAgent };
        const alipayBalance = getFlowNumberValue('re-alipay-assets');
        const wechatBalance = getFlowNumberValue('re-wechat-balance');
        if (alipayBalance !== null) payload.alipay_balance = alipayBalance;
        if (wechatBalance !== null) payload.wechat_balance = wechatBalance;
        GM_xmlhttpRequest({
            method: 'PATCH',
            url: 'https://riskanalysis.aixzu.com/api/v1/admin/reports/' + encodeURIComponent(report.report_id),
            headers: {
                'accept': 'application/json, text/plain, */*',
                'content-type': 'application/json'
            },
            data: JSON.stringify(payload),
            // 必须显式给 timeout：否则请求挂起时 zhimaSubmitting 永不复位，提交按钮会锁死到刷新页面
            timeout: 15000,
            onload: function(response) {
                try {
                    const ok = response.status >= 200 && response.status < 300;
                    callback(ok ? null : new Error('http ' + response.status), ok);
                } catch (e) {
                    callback(e, false);
                }
            },
            onerror: function() { callback(new Error('network'), false); },
            ontimeout: function() { callback(new Error('timeout'), false); }
        });
    }

    // 芝麻分提交流程入口（自动处理时 / 测试按钮共用）
    // isTest: true = 测试提交（Toast 带「测试」字样，按钮禁用防连点）
    function runZhimaSubmit(isTest) {
        if (zhimaSubmitting) { if (isTest) showErrorToast('芝麻分正在提交中…'); return; }
        // 流水宝未开启：拦截外联提交（自动处理路径已在上链前过滤，此处仅测试按钮会走到，静默跳过自动路径）
        if (!isLiushuiBaoEnabled()) {
            if (isTest) showErrorToast('此客户未开启流水宝');
            if (!isTest) setWorkflowNode('zhima', 'skipped', '跳过芝麻分');
            return;
        }
        const name = (cachedName || '').trim();
        if (!name) {
            showErrorToast('客户姓名为空，' + (isTest ? '请先获取订单数据' : '跳过芝麻分提交'));
            if (!isTest) setWorkflowNode('zhima', 'skipped', '跳过芝麻分');
            return;
        }
        const score = getZhimaScoreValue();
        if (score === null) {
            showErrorToast('芝麻信用未填写，' + (isTest ? '请先填写芝麻信用' : '跳过提交'));
            if (!isTest) setWorkflowNode('zhima', 'skipped', '跳过芝麻分');
            return;
        }
        const serviceAgent = (document.getElementById('re-staff-name')?.textContent || '').trim();
        if (!serviceAgent) {
            showErrorToast('客服姓名为空，请先在设置中填写客服姓名');
            if (!isTest) setWorkflowNode('zhima', 'skipped', '跳过芝麻分');
            return;
        }

        zhimaSubmitting = true;
        const testBtn = document.getElementById('re-zhima-test-btn');
        const btnLabel = testBtn ? testBtn.textContent : '';
        if (isTest && testBtn) { testBtn.disabled = true; testBtn.textContent = '提交中…'; }

        // 统一收口：搜索失败 / 无报告 / 提交成功 / 提交失败 / 超时，都复位互斥锁与按钮文案
        let finished = false;
        const finish = function() {
            if (finished) return false;
            finished = true;
            zhimaSubmitting = false;
            if (isTest && testBtn) { testBtn.disabled = false; testBtn.textContent = btnLabel || '测试提交'; }
            return true;
        };

        searchZhimaReport(name, function(searchErr, report) {
            if (searchErr) {
                if (!finish()) return;
                if (!isTest) setWorkflowNode('zhima', 'failed', '芝麻分失败');
                showErrorToast('芝麻分提交失败：搜索报告请求异常');
                return;
            }
            if (!report) {
                if (!finish()) return;
                if (!isTest) setWorkflowNode('zhima', 'failed', '无报告');
                showErrorToast('未找到该客户的风控报告');
                return;
            }
            submitZhimaScore(report, score, serviceAgent, function(submitErr, ok) {
                if (!finish()) return;
                if (ok) {
                    if (!isTest) setWorkflowNode('zhima', 'done', '已芝麻分');
                    // 同步反馈：随芝麻分一起 PATCH 的支宝资产/微信余额（未填不带字段、不显示）
                    const extraParts = [];
                    const alipayBalance = getFlowNumberValue('re-alipay-assets');
                    const wechatBalance = getFlowNumberValue('re-wechat-balance');
                    if (alipayBalance !== null) extraParts.push('支宝资产 ' + alipayBalance);
                    if (wechatBalance !== null) extraParts.push('微信余额 ' + wechatBalance);
                    const extraText = extraParts.length ? '，已同步' + extraParts.join('、') : '';
                    showSuccessToast((isTest ? '测试成功！' : '') + '芝麻分已提交：' + score + extraText);
                } else {
                    if (!isTest) setWorkflowNode('zhima', 'failed', '芝麻分失败');
                    showErrorToast('芝麻分提交失败' + (submitErr && submitErr.message ? '（' + submitErr.message + '）' : ''));
                }
            });
        });
    }

    function loadLowPerfSetting() {
        const saved = localStorage.getItem(CONFIG.STORAGE.lowPerfKey);
        lowPerfEnabled = saved === 'true';
        const lowPerfCheckbox = document.getElementById('re-setting-low-perf');
        if (lowPerfCheckbox) {
            lowPerfCheckbox.checked = lowPerfEnabled;
        }
        if (lowPerfEnabled) {
            panel.classList.add('re-low-perf');
        }
    }

    function saveLowPerfSetting(enabled) {
        localStorage.setItem(CONFIG.STORAGE.lowPerfKey, enabled.toString());
        lowPerfEnabled = enabled;
        if (enabled) {
            panel.classList.add('re-low-perf');
        } else {
            panel.classList.remove('re-low-perf');
        }
    }

    loadAutoAgeSetting();
    loadAutoFetchSetting();
    loadAutoContactQuerySetting();
    loadPreventRefreshSetting();
    loadLiushuiBaoMemorySetting();
    loadZhimaAutoSubmitSetting();
    loadAutoRefreshSetting();
    loadAutoRoundSetting();
    loadLowPerfSetting();

    openStaffDB().then(() => {
        return getStaffName();
    }).then(name => {
        cachedStaffName = name || '';
    }).catch(() => {});

    const settingsTabs = document.querySelectorAll('.re-settings-tab');
    settingsTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabName = this.dataset.tab;
            settingsTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            document.querySelectorAll('.re-settings-panel').forEach(panel => {
                panel.classList.remove('active');
            });
            const targetPanel = document.getElementById('re-settings-' + tabName);
            if (targetPanel) {
                targetPanel.classList.add('active');
            }
        });
    });

    const autoAgeCheckbox = document.getElementById('re-setting-auto-age');
    if (autoAgeCheckbox) {
        autoAgeCheckbox.addEventListener('change', function() {
            saveAutoAgeSetting(this.checked);
        });
    }

    const autoFetchCheckbox = document.getElementById('re-setting-auto-fetch');
    if (autoFetchCheckbox) {
        autoFetchCheckbox.addEventListener('change', function() {
            saveAutoFetchSetting(this.checked);
        });
    }

    const autoContactQueryCheckbox = document.getElementById('re-setting-auto-contact-query');
    if (autoContactQueryCheckbox) {
        autoContactQueryCheckbox.addEventListener('change', function() {
            saveAutoContactQuerySetting(this.checked);
        });
    }

    const preventRefreshCheckbox = document.getElementById('re-setting-prevent-refresh');
    if (preventRefreshCheckbox) {
        preventRefreshCheckbox.addEventListener('change', function() {
            savePreventRefreshSetting(this.checked);
        });
    }

    const zhimaSubmitCheckbox = document.getElementById('re-setting-zhima-submit');
    if (zhimaSubmitCheckbox) {
        zhimaSubmitCheckbox.addEventListener('change', function() {
            saveZhimaAutoSubmitSetting(this.checked);
            renderWorkflowPreview(); // 芝麻分节点是否上链实时联动
            showSuccessToast(this.checked ? '主动提交芝麻分：已开启' : '主动提交芝麻分：已关闭');
        });
    }

    const zhimaTestBtn = document.getElementById('re-zhima-test-btn');
    if (zhimaTestBtn) {
        zhimaTestBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            runZhimaSubmit(true);
        });
    }

    // 查看报告：搜索客户最新风控报告，新标签页打开详情页
    const viewReportBtn = document.getElementById('re-btn-view-report');
    if (viewReportBtn) {
        viewReportBtn.addEventListener('click', function() {
            // 流水宝未开启：拦截外联查询
            if (!isLiushuiBaoEnabled()) {
                showErrorToast('此客户未开启流水宝');
                return;
            }
            const name = (cachedName || '').trim();
            if (!name) {
                showErrorToast('请先获取订单数据');
                return;
            }
            searchZhimaReport(name, function(err, report) {
                if (err) {
                    showErrorToast('查询报告失败：网络异常');
                    return;
                }
                if (!report) {
                    showErrorToast('没有相关报告');
                    return;
                }
                window.open('https://riskanalysis.aixzu.com/report/' + encodeURIComponent(report.report_id), '_blank');
            });
        });
    }

    const autoRefreshCheckbox = document.getElementById('re-setting-auto-refresh');
    if (autoRefreshCheckbox) {
        autoRefreshCheckbox.addEventListener('change', function() {
            saveAutoRefreshSetting(this.checked);
        });
    }

    const autoRoundCheckbox = document.getElementById('re-setting-auto-round');
    if (autoRoundCheckbox) {
        autoRoundCheckbox.addEventListener('change', function() {
            saveAutoRoundSetting(this.checked);
        });
    }

    const lowPerfCheckbox = document.getElementById('re-setting-low-perf');
    if (lowPerfCheckbox) {
        lowPerfCheckbox.addEventListener('change', function() {
            saveLowPerfSetting(this.checked);
        });
    }

    const staffNameCard = document.getElementById('re-setting-staff-name-card');
    if (staffNameCard) {
        staffNameCard.addEventListener('click', function() {
            showStaffInputModal();
        });
    }

    window.addEventListener('beforeunload', function(e) {
        if (!preventRefreshEnabled) return;

        const zhimaCreditInput = document.getElementById('re-zhima-credit');
        if (zhimaCreditInput && zhimaCreditInput.value.trim() !== '') {
            e.preventDefault();
            e.returnValue = '已有相关数据，确定要刷新页面吗？';
            return e.returnValue;
        }
    });

    function getCurrentOrderRow() {
        return currentOrderRow || document.querySelector('#table tbody tr');
    }

    function getCurrentProductCell() {
        return getCurrentOrderRow()?.querySelector('td:nth-child(4)') || null;
    }

    function readCurrentOrderNo() {
        const cell = getCurrentProductCell();
        const paragraph = cell ? Array.from(cell.querySelectorAll('p'))
            .find(p => /^订单号[：:]/.test(p.textContent.trim())) : null;
        return paragraph?.textContent.trim().match(/^订单号[：:]\s*(\d+)/)?.[1] || '';
    }

    function getCurrentCustomerCell() {
        const row = getCurrentOrderRow();
        return row ? row.querySelector('td:nth-child(3)') : null;
    }

    // 客服信息列（第 2 列）第一段「审单客服：xxx」；取不到时返回空串
    function getCurrentAuditStaffName() {
        const row = getCurrentOrderRow();
        const cell = row ? row.querySelector('td:nth-child(2)') : null;
        if (!cell) return '';
        const paragraph = Array.from(cell.querySelectorAll('p'))
            .find(p => /审单客服[：:]/.test(p.textContent || ''));
        if (!paragraph) return '';
        return (paragraph.textContent || '').replace(/^\s*审单客服[：:]\s*/, '').trim();
    }

    function getCurrentIdCardElement() {
        const customerCell = getCurrentCustomerCell();
        return customerCell ? customerCell.querySelector('.id-card span') : null;
    }

    function getCurrentModelText() {
        const customerCell = getCurrentCustomerCell();
        if (!customerCell) return '';

        const modelParagraph = Array.from(customerCell.querySelectorAll('p'))
            .find(p => p.textContent.includes('用户机型：'));
        return modelParagraph ? modelParagraph.textContent.trim() : '';
    }

    // 面板打开后的统一初始化/加载序列：togglePanel 直开与身份证确认弹窗各回调路径共用
    // （此前 5 处复制粘贴已发生漂移：取消/外点路径缺 initStaffName 或 initEditableSelects，此处统一补齐）
    function showPanelAndLoadData() {
        panel.classList.remove('re-panel-hidden');
        panel.classList.add('re-panel-visible');
        panel.classList.remove('re-panel-closing');
        resetCollapsibleSections();
        restorePanelPosition();
        initStaffName();
        initEditableSelects();
        fetchOrderData();
        fetchPageData();
        fetchProductData();
        if (autoFetchEnabled) {
            setTimeout(() => {
                const newRentDisplay = document.getElementById('re-new-rent');
                const hasData = newRentDisplay && newRentDisplay.textContent.trim() !== '';
                if (!hasData) {
                    refreshOrderRiskData();
                }
            }, 100);
        }
        fetchLinkedPageData();
        if (autoContactQueryEnabled) {
            scheduleAutoContactQuery();
        }
    }

    function togglePanel(show) {
        if (show) {
            if (!lazyInit.appearance) {
                lazyInit.appearance = true;
                initAppearanceSettings();
            }

            const idCardEl = getCurrentIdCardElement();
            const idCard = idCardEl ? idCardEl.textContent.trim() : '';

            if (idCard.includes('*') && cachedAge === null) {
                pendingShowPanel = true;
                if (autoAgeEnabled) {
                    if (confirmOkBtn) {
                        confirmOkBtn.click();
                    }
                } else {
                    if (confirmModal) {
                        confirmModal.classList.add('re-modal-visible');
                    }
                }
                return;
            }

            showPanelAndLoadData();
        } else {
            panel.classList.add('re-panel-closing');
            setTimeout(() => {
                panel.classList.add('re-panel-hidden');
                panel.classList.remove('re-panel-visible');
                panel.classList.remove('re-panel-closing');
            }, 200);
        }
    }

    if (confirmOkBtn) {
        confirmOkBtn.addEventListener('click', function() {
            if (confirmModal) {
                confirmModal.classList.remove('re-modal-visible');
            }

            const currentRow = getCurrentOrderRow();
            const showIdCardBtn = currentRow ? currentRow.querySelector('button.show-sensitive-data[data-id]') : null;
            if (showIdCardBtn) {
                showIdCardBtn.click();

                setTimeout(() => {
                    const idCardEl = getCurrentIdCardElement();
                    const idCard = idCardEl ? idCardEl.textContent.trim() : '';

                    if (!idCard.includes('*')) {
                        cachedAge = calculateAge(idCard);
                        cachedGender = getGenderFromIdCard(idCard);
                    }

                    if (pendingShowPanel) {
                        pendingShowPanel = false;
                        showPanelAndLoadData();
                    }
                }, 500);
            } else {
                if (pendingShowPanel) {
                    pendingShowPanel = false;
                    showPanelAndLoadData();
                }
            }
        });
    }

    if (confirmCancelBtn) {
        confirmCancelBtn.addEventListener('click', function() {
            if (confirmModal) {
                confirmModal.classList.remove('re-modal-visible');
            }
            if (pendingShowPanel) {
                pendingShowPanel = false;
                showPanelAndLoadData();
            }
        });
    }

    if (confirmModal) {
        confirmModal.addEventListener('click', function(e) {
            if (e.target === confirmModal) {
                confirmModal.classList.remove('re-modal-visible');
                if (pendingShowPanel) {
                    pendingShowPanel = false;
                    showPanelAndLoadData();
                }
            }
        });
    }

    function isPanelVisible() {
        return !panel.classList.contains('re-panel-hidden');
    }

    document.addEventListener('keydown', (e) => {
        if (e.altKey && e.key.toLowerCase() === 'c') {
            e.preventDefault();
            togglePanel(!isPanelVisible());
        }
    });

    document.addEventListener('click', (e) => {
        const isClickOnConfirmModal = confirmModal && confirmModal.contains(e.target);
        const manageModal = document.getElementById('re-select-manage-modal');
        const isClickOnManageModal = manageModal && manageModal.contains(e.target);
        const multiSelectManageModal = document.getElementById('re-multi-select-manage-modal');
        const isClickOnMultiSelectManageModal = multiSelectManageModal && multiSelectManageModal.contains(e.target);
        const genericIframeModal = document.getElementById('re-generic-iframe-modal');
        const isClickOnGenericIframeModal = genericIframeModal && genericIframeModal.contains(e.target);
        const modelOrdersModal = document.getElementById('re-model-orders-modal');
        const isClickOnModelOrdersModal = modelOrdersModal && modelOrdersModal.contains(e.target);
        const orderDetailModal = document.getElementById('re-order-detail-modal');
        const isClickOnOrderDetailModal = orderDetailModal && orderDetailModal.contains(e.target);
        const dayEditModal = document.getElementById('re-day-edit-modal');
        const isClickOnDayEditModal = dayEditModal && dayEditModal.contains(e.target);
        const repeatOrdersModal = document.getElementById('re-repeat-orders-modal');
        const isClickOnRepeatOrdersModal = repeatOrdersModal && repeatOrdersModal.contains(e.target);
        const reviewConfirmModal = document.getElementById('re-review-confirm-modal');
        const isClickOnReviewConfirmModal = reviewConfirmModal && reviewConfirmModal.contains(e.target);
        // 宽下拉面板与历史悬停浮卡挂在 body 上（fixed 定位避开面板 transform 祖先），需排除
        const isClickOnMultiSelectDrop = e.target.closest && e.target.closest('.re-multi-select-dropdown');
        const isClickOnHistHoverCard = e.target.closest && e.target.closest('.re-history-hover-card');
        const isClickOnLayuiLayer = e.target.closest && (e.target.closest('.layui-layer') || e.target.closest('.layui-layer-shade'));

        if (isPanelVisible() && !panel.contains(e.target) && !isDragging && !isResizing && !justFinishedInteraction && !isClickOnConfirmModal && !isClickOnManageModal && !isClickOnMultiSelectManageModal && !isClickOnGenericIframeModal && !isClickOnModelOrdersModal && !isClickOnOrderDetailModal && !isClickOnDayEditModal && !isClickOnRepeatOrdersModal && !isClickOnReviewConfirmModal && !isClickOnMultiSelectDrop && !isClickOnHistHoverCard && !isClickOnLayuiLayer) {
            togglePanel(false);
        }
        if (justFinishedInteraction) {
            justFinishedInteraction = false;
        }
    });

    header.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;

        isDragging = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;

        const rect = panel.getBoundingClientRect();
        panelStartX = rect.left;
        panelStartY = rect.top;

        requestAnimationFrame(() => {
            panel.classList.add('re-dragging');
            panel.style.transform = 'none';
            panel.style.left = `${panelStartX}px`;
            panel.style.top = `${panelStartY}px`;
            panel.style.right = 'auto';
            panel.style.bottom = 'auto';
        });

        document.body.style.userSelect = 'none';
    });

    resizeHandle.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        isResizing = true;
        panel.classList.add('re-dragging');
        e.stopPropagation();
        document.body.style.userSelect = 'none';
    });

    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            const deltaX = e.clientX - dragStartX;
            const deltaY = e.clientY - dragStartY;

            let newX = panelStartX + deltaX;
            let newY = panelStartY + deltaY;

            const maxX = window.innerWidth - panel.offsetWidth;
            const maxY = window.innerHeight - panel.offsetHeight;

            newX = Math.max(0, Math.min(newX, maxX));
            newY = Math.max(0, Math.min(newY, maxY));

            panel.style.left = `${newX}px`;
            panel.style.top = `${newY}px`;
        }

        if (isResizing) {
            const rect = panel.getBoundingClientRect();
            const newWidth = e.clientX - rect.left;
            const newHeight = e.clientY - rect.top;

            if (newWidth >= 800 && newWidth <= window.innerWidth * 0.95) {
                panel.style.width = `${newWidth}px`;
            }
            if (newHeight >= 500 && newHeight <= window.innerHeight * 0.95) {
                panel.style.height = `${newHeight}px`;
            }
        }
    });

    document.addEventListener('mouseup', () => {
        if (isDragging || isResizing) {
            savePanelPosition();
            panel.classList.remove('re-dragging');
            justFinishedInteraction = true;
            // 面板尺寸变化后按新宽度重绘 canvas 图表（通过率波动/订单趋势），否则图不随面板伸缩
            if (isResizing && lazyInit.analysis) {
                const analysisPage = document.getElementById('re-page-analysis');
                if (analysisPage && analysisPage.style.display !== 'none') {
                    renderAnalysisData();
                }
            }
        }
        isDragging = false;
        isResizing = false;
        document.body.style.userSelect = '';
    });

    document.addEventListener('mouseleave', () => {
        if (isDragging || isResizing) {
            isDragging = false;
            isResizing = false;
            panel.classList.remove('re-dragging');
            document.body.style.userSelect = '';
        }
    });

    window.addEventListener('blur', () => {
        if (isDragging || isResizing) {
            isDragging = false;
            isResizing = false;
            panel.classList.remove('re-dragging');
            document.body.style.userSelect = '';
        }
    });

    const dragCancelBtn = document.getElementById('re-drag-cancel-btn');
    if (dragCancelBtn) {
        dragCancelBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            isDragging = false;
            isResizing = false;
            panel.classList.remove('re-dragging');
            document.body.style.userSelect = '';
        });
    }

    const navItems = panel.querySelectorAll('.re-nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            navItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');

            const pages = ['re-page-data', 're-page-settings', 're-page-history', 're-page-analysis', 're-page-review'];
            const rightColumn = document.getElementById('re-right-column');
            const pageType = this.getAttribute('data-page') || 'data';

            pages.forEach(pageId => {
                const pageEl = document.getElementById(pageId);
                if (pageEl) pageEl.style.display = 'none';
            });

            const targetPage = document.getElementById(`re-page-${pageType}`);
            if (targetPage) targetPage.style.display = 'flex';

            if (pageType === 'data') {
                if (rightColumn) rightColumn.style.display = 'flex';
            } else {
                if (rightColumn) rightColumn.style.display = 'none';
            }

            if (pageType === 'history' && !lazyInit.history) {
                lazyInit.history = true;
                renderHistoryRecords();
            } else if (pageType === 'history') {
                renderHistoryRecords();
            }

            if (pageType === 'review') {
                renderReviewCenter();
                updateReviewEnergyBar();
            }

            if (pageType === 'analysis') {
                if (!lazyInit.analysisEvents) {
                    lazyInit.analysisEvents = true;
                    initAnalysisEvents();
                }
                if (!lazyInit.analysis) {
                    lazyInit.analysis = true;
                    renderAnalysisData();
                    renderModelAnalysis();
                }
                // 数据不变时静默重绘（drawOrderChart 内部指纹比对跳过动画）
            }

        });
    });

    const actionBtns = panel.querySelectorAll('.re-action-btn');
    actionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });

    // 交互区分裂按钮：主按钮默认执行“自动处理”，下拉展开其余三项操作
    const actionSplit = document.getElementById('re-action-split');
    const splitToggle = document.getElementById('re-split-toggle');
    const splitMenu = document.getElementById('re-split-menu');
    const splitMain = document.getElementById('re-btn-auto-process');
    if (actionSplit && splitToggle && splitMenu) {
        function closeSplitMenu() {
            splitMenu.hidden = true;
            splitToggle.setAttribute('aria-expanded', 'false');
        }

        splitToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            const willOpen = splitMenu.hidden;
            splitMenu.hidden = !willOpen;
            splitToggle.setAttribute('aria-expanded', String(willOpen));
            if (willOpen) {
                const firstItem = splitMenu.querySelector('button');
                if (firstItem) firstItem.focus();
            }
        });

        splitMenu.addEventListener('click', function(e) {
            if (e.target.closest('button')) closeSplitMenu();
        });

        actionSplit.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeSplitMenu();
                splitToggle.focus();
            }
        });

        document.addEventListener('click', function(e) {
            if (!actionSplit.contains(e.target)) closeSplitMenu();
        });

        if (splitMain && window.MutationObserver) {
            const syncSplitState = function() {
                const busy = !!splitMain.disabled || splitMain.classList.contains('processing');
                splitToggle.disabled = busy;
                actionSplit.classList.toggle('is-processing', busy);
                if (busy) closeSplitMenu();
            };
            new MutationObserver(syncSplitState).observe(splitMain, {
                attributes: true,
                attributeFilter: ['class', 'disabled']
            });
            syncSplitState();
        }
    }

    // 面板当前订单号：占位符视为未获取（不生成随机号兜底，避免真实订单未加载时误提交）
    function getPanelOrderNo() {
        const el = document.getElementById('re-order-no');
        const text = el ? el.textContent.trim() : '';
        return (text && text !== '【无参数】') ? text : '';
    }

    function getPageDataByXPath(xpath) {
        const result = document.evaluate(xpath, document, null, XPathResult.STRING_TYPE, null);
        return result.stringValue.trim();
    }

    function getElementByXPath(xpath) {
        const result = document.evaluate(xpath, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null);
        return result.singleNodeValue;
    }

    function calculateAge(idCard) {
        if (!idCard || idCard.length < 14) return '';
        const year = parseInt(idCard.substring(6, 10));
        const month = parseInt(idCard.substring(10, 12));
        const day = parseInt(idCard.substring(12, 14));
        const today = new Date();
        const birthDate = new Date(year, month - 1, day);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    }

    function getGenderFromIdCard(idCard) {
        if (!idCard || idCard.length < 17) return '';
        const secondLastDigit = parseInt(idCard.charAt(16));
        return secondLastDigit % 2 === 1 ? '男' : '女';
    }

    let cachedAge = null;
    let cachedGender = null;
    let cachedName = '';
    let cachedNewChainLink = null;
    let cachedDiscount = null;
    let cachedShop = '';
    let cachedProductModel = '';
    let cachedPackageInfo = '';

    function readProductModel() {
        const cell = getCurrentProductCell();
        const paragraph = cell ? Array.from(cell.querySelectorAll('p'))
            .find(p => /^商品信息[：:]/.test(p.textContent.trim())) : null;
        return paragraph ? paragraph.textContent.trim().replace(/^商品信息[：:]\s*/, '').trim() : '';
    }

    // 机型核心标识提取（数字+系列后缀，如 16pro/15promax），用于机型全等比对
    function extractModelToken(s) {
        const n = (s || '').toLowerCase().replace(/\s+/g, '').replace(/（[^）]*）|\([^)]*\)/g, '');
        // 后缀白名单含 air/e：区分 17↔17 Air↔17e、16↔16e，避免兜底取数字后互判（promax 必须在 pro 前）
        const m = n.match(/(\d{1,2})(promax|pro|plus|mini|ultra|air|e)/);
        if (m) return m[1] + m[2];
        const d = n.match(/(\d{1,2})/);
        return d ? d[1] : n;
    }

    // 用户机型 vs 本单机型相同（客户疑似办理相同设备）
    function isSameDeviceModel() {
        const userModelText = getCurrentModelText().replace(/^用户机型[：:]\s*/i, '').trim();
        const userToken = extractModelToken(userModelText);
        const orderToken = extractModelToken(cachedProductModel);
        return !!(userToken && orderToken && userToken === orderToken);
    }

    // 按本单商品机型或套餐信息识别华为系列，不区分大小写。
    function isHuaweiSeries() {
        return /huawei/i.test(cachedProductModel) || /华为/.test(cachedPackageInfo);
    }

    function syncHuaweiExpandRestriction() {
        const restricted = isHuaweiSeries();
        const expandSwitch = document.getElementById('re-rent-expand');
        if (expandSwitch) {
            expandSwitch.disabled = restricted;
            const switchLabel = expandSwitch.closest('.re-switch');
            if (switchLabel) switchLabel.title = restricted ? '华为系列只有一个方案，不支持拓展' : '';
            if (restricted && expandSwitch.checked) {
                expandSwitch.checked = false;
                expandSwitch.dispatchEvent(new Event('change'));
                // 无锁结果行独立于拓展开关，保留无锁模式现有行为。
                if (noLockModeActive) refreshNoLockUI();
            }
        }
        const badgeWrap = document.getElementById('re-expand-restrict-badge');
        if (badgeWrap) {
            const existing = badgeWrap.querySelector('.re-huawei-badge');
            if (restricted && !existing) {
                const badge = document.createElement('span');
                badge.className = 're-huawei-badge';
                badge.textContent = '华为系列';
                badge.title = '华为系列只有一个方案，不支持拓展';
                badgeWrap.appendChild(badge);
            } else if (!restricted && existing) {
                existing.remove();
            }
            badgeWrap.style.display = badgeWrap.children.length ? 'inline-flex' : 'none';
        }
    }

    // AppStore 管控：按本单商品及本单综合风险判断；方案二必存在且固定限制。
    // 三档：双限（命中限制）/ 单限（未命中但有方案二）/ 不写（未命中且无方案二）
    const APPSTORE_RESTRICTION_REMARK_BOTH = '方案一：限制Appstore、方案二：限制Appstore+限制ID';
    const APPSTORE_RESTRICTION_REMARK_PLAN2 = '方案一：正常上锁、方案二：限制Appstore+限制ID';
    // 旧版整段标记（含【】）与新版方案文案统一去掉括号后比对，便于清理历史数据
    const APPSTORE_REMARK_MARKERS = [
        '需限制AppStore',
        '方案1和2均需限制AppStore',
        '仅方案2需限制AppStore',
        APPSTORE_RESTRICTION_REMARK_BOTH,
        APPSTORE_RESTRICTION_REMARK_PLAN2
    ];
    const APPSTORE_REFERENCE_SPEECH = '订单通过之后，会自动安装我们的【WebAppStore】作为同步软件，主流应用的话都是可以正常从苹果商店下载的，下载之后用我们的软件同步一下就行，您看这边可以接受吗？';
    let appStoreRiskOrderNo = '';
    let appStoreRiskText = '';
    let appStoreRemarkInitialized = false; // 本次订单首次自动写入标记；之后只替换自动标记，不覆盖用户手写内容。
    let appStoreDesiredRemark = '';
    let riskRequestGeneration = 0;
    let orderContextGeneration = 0;
    let appStorePreviewReady = false;

    function getAppStoreRestrictionModel(model) {
        const normalizedModel = String(model || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase();
        if (/(?:^|[^0-9])18promax(?![a-z])/.test(normalizedModel)) return '18ProMax';
        if (/(?:^|[^0-9])18pro(?![a-z])/.test(normalizedModel)) return '18Pro';
        if (/(?:^|[^0-9])17promax(?![a-z])/.test(normalizedModel)) return '17ProMax';
        if (/(?:^|[^0-9])17pro(?![a-z])/.test(normalizedModel)) return '17Pro';
        if (/(?:^|[^0-9])16promax(?![a-z])/.test(normalizedModel)) return '16ProMax';
        if (/(?:^|[^0-9])16pro(?![a-z])/.test(normalizedModel)) return '16Pro';
        if (/(?:^|[^0-9])15promax(?![a-z])/.test(normalizedModel)) return '15ProMax';
        // 兼容商品名里使用 15pm / 16p / 16pm / 17p / 17pm / 18p / 18pm 这类缩写
        const aliasModels = [
            ['18pm', '18ProMax'], ['18p', '18Pro'],
            ['17pm', '17ProMax'], ['17p', '17Pro'],
            ['16pm', '16ProMax'], ['16p', '16Pro'],
            ['15pm', '15ProMax']
        ];
        for (const [alias, modelName] of aliasModels) {
            if (new RegExp('(?:^|[^0-9])' + alias + '(?![a-z])').test(normalizedModel)) return modelName;
        }
        return '';
    }

    function getAppStoreRestrictionLevel(model, riskText) {
        // 7 个指定机型：T7-T10 需限制；任意机型：T10 需限制。
        const match = String(riskText || '').normalize('NFKC')
            .match(/(?:^|[^a-z0-9])T\s*(10|[1-9])(?=$|[^a-z0-9.])/i);
        const level = match ? Number(match[1]) : 0;
        if (!level || level < 7 || level > 10) return '';
        if (level === 10) return 'T10';
        return getAppStoreRestrictionModel(model) ? 'T' + level : '';
    }

    function getCurrentAppStoreRestrictionLevel() {
        const orderNo = getPanelOrderNo();
        if (!orderNo || orderNo !== appStoreRiskOrderNo || orderNo !== readCurrentOrderNo()) return '';
        return getAppStoreRestrictionLevel(cachedProductModel, appStoreRiskText);
    }

    function isAppStoreNoLockMode() {
        const panelEl = document.getElementById('re-system-panel');
        return !!(panelEl && panelEl.classList.contains('re-no-lock-mode'));
    }

    function getAppStoreBadgeMode() {
        if (isAppStoreNoLockMode()) return 'none';
        if (getCurrentAppStoreRestrictionLevel()) return 'both';
        // 单限只限制方案二：拓展未打开或没选方案二时，没有方案二可限制
        if (isPlanTwoSelected()) return 'plan2';
        return 'none';
    }

    function getAppStoreBadgeText(mode) {
        return mode === 'both' ? '商店限制[双限]' : '商店限制[单限]';
    }

    function getAppStoreBadgeTooltip(mode) {
        const base = mode === 'both'
            ? '双限：方案1、方案2均需限制AppStore下载。\n方案一：限制Appstore，ID可更换。\n方案二：限制Appstore，ID不可更换。'
            : '单限：仅方案2需限制AppStore下载。\n方案一：正常上锁，ID可更换。\n方案二：限制Appstore，ID不可更换。';
        return base + '\n\n参考话术：\n' + APPSTORE_REFERENCE_SPEECH;
    }

    function getAppStoreSpecialRemarkText(mode) {
        if (mode === 'both') return APPSTORE_RESTRICTION_REMARK_BOTH;
        if (mode === 'plan2') return APPSTORE_RESTRICTION_REMARK_PLAN2;
        return '';
    }

    function isPlanTwoSelected() {
        const expandSwitch = document.getElementById('re-rent-expand');
        if (!expandSwitch || !expandSwitch.checked) return false;
        const expandType = document.getElementById('re-expand-type');
        return !!(expandType && String(expandType.value || '').includes('方案二'));
    }

    // 特殊备注整段用【】包裹：内部读写一律先拆括号，写完再包回去。
    function unwrapSpecialRemark(text) {
        const value = String(text || '').trim();
        if (value.length >= 2 && value.startsWith('【') && value.endsWith('】')) {
            return value.slice(1, -1).trim();
        }
        return value;
    }

    function wrapSpecialRemark(text) {
        const inner = String(text || '').trim();
        return inner ? '【' + inner + '】' : '';
    }

    function composeAppStoreSpecialRemark(text, desiredRemark) {
        const segments = unwrapSpecialRemark(text).split(/[；;]/).map(segment => segment.trim()).filter(Boolean);
        const cleaned = [];
        for (const segment of segments) {
            const bare = segment.replace(/^【+/, '').replace(/】+$/, '').trim();
            let matched = '';
            for (const marker of APPSTORE_REMARK_MARKERS) {
                if (bare === marker || bare.startsWith(marker)) {
                    matched = marker;
                    break;
                }
            }
            if (!matched) {
                cleaned.push(segment);
                continue;
            }
            // 标记后面紧挨着用户手写内容时，只删标记本身
            const rest = bare.slice(matched.length).replace(/^[、，,\s]+/, '').trim();
            if (rest) cleaned.push(rest);
        }
        const base = cleaned.join('；');
        if (!desiredRemark) return wrapSpecialRemark(base);
        return wrapSpecialRemark(base ? base + '；' + desiredRemark : desiredRemark);
    }

    // 仅同步 DOM/输入值，不在这里重绘预览，避免启动阶段读取尚未初始化的预览常量。
    function syncAppStoreRestriction() {
        const mode = getAppStoreBadgeMode();
        const noLock = mode === 'none';
        const badgeWrap = document.getElementById('re-expand-restrict-badge');
        if (badgeWrap) {
            let badge = badgeWrap.querySelector('.re-appstore-badge');
            if (noLock) {
                if (badge) badge.remove();
            } else {
                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = 're-appstore-badge';
                    badgeWrap.appendChild(badge);
                }
                badge.textContent = getAppStoreBadgeText(mode);
                badge.title = getAppStoreBadgeTooltip(mode);
            }
            badgeWrap.style.display = badgeWrap.children.length ? 'inline-flex' : 'none';
        }
        const input = document.getElementById('re-special-remark');
        if (!input) return;
        // 三档：both/plan2 写方案文案；none（无锁、未命中且无方案二）只清理不写。
        const desired = getAppStoreSpecialRemarkText(mode);
        if (!appStoreRemarkInitialized) {
            const next = composeAppStoreSpecialRemark(input.value, desired);
            if (input.value !== next) input.value = next;
            appStoreRemarkInitialized = true;
            appStoreDesiredRemark = desired;
            return;
        }
        // 无锁模式、风控单限/双限切换时同步自动标记；只替换固定标记，不覆盖用户手写内容。
        if (desired !== appStoreDesiredRemark) {
            const next = composeAppStoreSpecialRemark(input.value, desired);
            if (input.value !== next) input.value = next;
            appStoreDesiredRemark = desired;
        }
    }

    function refreshAppStoreRestriction() {
        syncAppStoreRestriction();
        if (appStorePreviewReady) {
            updatePreview();
            updateRiskPreview();
        }
    }

    // 上锁字段名两态：非无锁「审核价格」；无锁内恒为「正常上锁」
    function getLockLabel() {
        if (!noLockModeActive) return '审核价格';
        return '正常上锁';
    }

    // ==================== 无锁模式（每单重置，不持久化） ====================
    let noLockModeActive = false;
    let noLockOrderSnapshot = '';      // 进入无锁模式时的订单号，用于切单重置
    let noLockExpandSnapshot = null;   // 进入无锁模式时拓展开关的状态快照，退出时恢复

    // 金额/数值输入统一解析：取文本中【第一个】数字（兼容千分位逗号），无数字返回 null
    // 修复旧实现 replace(/[^\d.]/g,'') 把区间 "5000-8000" 拼成 50008000 的问题
    function parseMoneyInput(raw) {
        const m = String(raw ?? '').match(/\d[\d,]*(?:\.\d+)?/);
        if (!m) return null;
        const n = parseFloat(m[0].replace(/,/g, ''));
        return isNaN(n) ? null : n;
    }

    // 区间检测：值中出现 2 段以上数字时提示「已按首值计算」（失焦时触发）
    function detectMultiNumber(el) {
        if (!el) return;
        const nums = String(el.value || '').match(/\d[\d,]*(?:\.\d+)?/g);
        if (nums && nums.length >= 2) {
            const rect = el.getBoundingClientRect();
            showTooltip('检测到区间，已按首值计算', rect.left, rect.bottom);
        }
    }

    // 换单重置：抓取结果归位为未知态，避免上一单的金额/机型残留参与计算
    function resetOrderFields() {
        const setText = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };
        const setVal = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.value = text;
        };
        // 切单使旧批次风控响应失效，并清空自动查询的 hasData 判断依据。
        riskRequestGeneration++;
        orderContextGeneration++;
        appStoreRiskOrderNo = '';
        appStoreRiskText = '';
        appStoreRemarkInitialized = false;
        appStoreDesiredRemark = '';
        const remarkInput = document.getElementById('re-special-remark');
        if (remarkInput) {
            const next = composeAppStoreSpecialRemark(remarkInput.value, '');
            if (remarkInput.value !== next) remarkInput.value = next;
        }
        ['re-new-rent', 're-today-apply', 're-7day-apply', 're-30day-apply',
            're-risk-level', 're-v4-risk', 're-legal-status'].forEach(id => setText(id, ''));
        setText('re-audit-staff-name', '--');
        const auditStaffCopyEl = document.getElementById('re-audit-staff-copy');
        if (auditStaffCopyEl) auditStaffCopyEl.title = '点击复制审单客服';
        const refreshIcon = document.getElementById('re-order-refresh');
        if (refreshIcon) refreshIcon.style.animation = '';
        setVal('re-phone-cost', '--');
        setVal('re-guide-price', '--');
        setText('re-min-down-payment', '--');
        setText('re-product-info', '--');
        setText('re-package-info', '--');
        setText('re-shop-order-count', '-- 次');
        setText('re-shop-remark', '暂无备注');
        // 监管机信息卡（分析页右侧）：同样属于上一单的抓取结果
        setText('re-device-model', '--');
        const devicePriceEl = document.getElementById('re-device-price');
        if (devicePriceEl) {
            devicePriceEl.textContent = '--';
            devicePriceEl.style.color = '';
            devicePriceEl.style.fontWeight = '';
        }
        const memberEl = document.getElementById('re-member-amount');
        if (memberEl) {
            memberEl.textContent = '';
            memberEl.style.display = 'none';
        }
        cachedDiscount = null;
        cachedProductModel = '';
        cachedPackageInfo = '';
        syncHuaweiExpandRestriction();
        refreshAppStoreRestriction();
        cachedShop = '';
        cachedNewChainLink = null;
        // 年龄/性别缓存同样按单失效：未解密时不得沿用上一位客户的值
        cachedAge = null;
        cachedGender = null;
        if (typeof updatePricePlaceholder === 'function') updatePricePlaceholder();
    }

    // 无锁条件：(花呗 + 分付 + V4风控) / 手机成本 >= 0.9
    // V4 风控值：只取显示文本中的第一个数字（如 "2000元 (30.77%)" → 2000，避免把百分比数字拼进来）
    function getV4RiskValue() {
        const text = String(document.getElementById('re-v4-risk')?.textContent || '');
        const m = text.match(/-?\d+(?:\.\d+)?/);
        return m ? parseFloat(m[0]) : 0;
    }

    function isNoLockSatisfied() {
        const huabei = parseMoneyInput(document.getElementById('re-huabei-status')?.value) || 0;
        const fenfu = parseMoneyInput(document.getElementById('re-wechat-fenfu')?.value) || 0;
        const v4Risk = getV4RiskValue();
        const phoneCost = parseMoneyInput(document.getElementById('re-phone-cost')?.value) || 0;
        if (phoneCost <= 0) return false;
        return (huabei + fenfu + v4Risk) / phoneCost >= 0.9;
    }

    // 无锁最低（沿用旧面板口径：0.9×成本 − 花呗 − 分付；成本未知返回 null）
    function getNoLockNeededAmount() {
        const huabei = parseMoneyInput(document.getElementById('re-huabei-status')?.value) || 0;
        const fenfu = parseMoneyInput(document.getElementById('re-wechat-fenfu')?.value) || 0;
        const phoneCost = parseMoneyInput(document.getElementById('re-phone-cost')?.value) || 0;
        if (phoneCost <= 0) return null;
        return Math.max(0, Math.round((0.9 * phoneCost - huabei - fenfu) * 100) / 100);
    }

    function getNoLockPlaceholderText() {
        const need = getNoLockNeededAmount();
        return need === null ? '无锁最低：成本未知' : '无锁最低：¥' + need;
    }

    // 无锁模式内且条件达标（达标态：只保留无锁结果行，正常上锁行隐藏）
    function isNoLockQualified() {
        return noLockModeActive && isNoLockSatisfied();
    }

    // 无锁比例：(花呗 + 分付 + V4) / 手机成本，向下取整；成本未知返回 null
    function getNoLockRatioPercent() {
        const huabei = parseMoneyInput(document.getElementById('re-huabei-status')?.value) || 0;
        const fenfu = parseMoneyInput(document.getElementById('re-wechat-fenfu')?.value) || 0;
        const v4Risk = getV4RiskValue();
        const phoneCost = parseMoneyInput(document.getElementById('re-phone-cost')?.value) || 0;
        if (phoneCost <= 0) return null;
        return Math.floor((huabei + fenfu + v4Risk) / phoneCost * 100);
    }

    // 无锁胶囊（仅无锁模式内显示）：达标绿 √可无锁(xx%) / 未达标灰 不满足(xx%)
    function refreshNoLockCapsule(qualified) {
        const badgeWrap = document.getElementById('re-expand-restrict-badge');
        if (!badgeWrap) return;
        let cap = badgeWrap.querySelector('.re-nolock-badge');
        if (!noLockModeActive) {
            if (cap) cap.remove();
            // 无其他胶囊时收起胶囊区
            if (!badgeWrap.children.length) badgeWrap.style.display = 'none';
            return;
        }
        const pct = getNoLockRatioPercent();
        const pctText = pct === null ? '--' : String(pct);
        if (!cap) {
            cap = document.createElement('span');
            badgeWrap.appendChild(cap);
        }
        cap.className = 're-nolock-badge ' + (qualified ? 're-nolock-badge-ok' : 're-nolock-badge-no');
        cap.textContent = qualified ? '√可无锁(' + pctText + '%)' : '不满足(' + pctText + '%)';
        badgeWrap.style.display = 'inline-flex';
    }

    // 刷新无锁模式相关 UI（按钮高亮/面板蓝光/标签切换/行显隐/胶囊）
    function refreshNoLockUI() {
        const btn = document.getElementById('re-btn-no-lock');
        const auditLabel = document.getElementById('re-audit-price-label');
        const auditRow = document.getElementById('re-audit-row');
        const expandLabel = document.getElementById('re-expand-switch-label');
        const expandPriceLabel = document.getElementById('re-expand-price-label');
        const expandInline = document.getElementById('re-expand-switch-inline');
        const expandSelect = document.getElementById('re-expand-type');
        const expandResultRow = document.querySelector('.re-expand-result-row');

        const qualified = isNoLockQualified();

        if (btn) btn.classList.toggle('re-no-lock-btn-active', noLockModeActive);
        panel.classList.toggle('re-no-lock-mode', noLockModeActive);

        // 审核价格 → 上锁方式命名（无锁内恒为正常上锁）
        if (auditLabel) auditLabel.textContent = getLockLabel();

        // 达标时隐藏正常上锁行（正常上锁输入框 + 审核结果下拉整行消失，只留无锁结果）
        if (auditRow) auditRow.style.display = qualified ? 'none' : '';

        // 无锁模式内开关行始终隐藏（达标后无锁结果行直接展示，无需手动开启）
        if (expandInline) expandInline.style.display = noLockModeActive ? 'none' : '';
        if (expandLabel) expandLabel.textContent = noLockModeActive ? '无锁' : '拓展';

        // 拓展类型下拉隐藏（无锁与拓展两套系统互斥）
        if (expandSelect) expandSelect.style.display = noLockModeActive ? 'none' : '';

        // 拓展价格 → 无锁结果；无锁模式内该行始终显示（不达标时与正常上锁行并存，可手动填无锁报价）
        if (expandPriceLabel) expandPriceLabel.textContent = noLockModeActive ? '无锁结果' : '拓展价格';
        if (noLockModeActive) {
            if (expandResultRow) expandResultRow.classList.add('re-visible');
        }

        // 无锁结果占位符：自动计算无锁最低（0.9×成本 − 花呗 − 分付）；退出时恢复常规占位
        const expandResultInputEl = document.getElementById('re-expand-result');
        if (expandResultInputEl) {
            if (noLockModeActive) {
                expandResultInputEl.placeholder = getNoLockPlaceholderText();
            } else if (typeof updatePricePlaceholder === 'function') {
                updatePricePlaceholder();
            }
        }

        // 无锁胶囊（仅模式内显示）
        refreshNoLockCapsule(qualified);

        // 无锁判定实时写入特殊备注（满足/不满足无锁条件）
        syncNoLockSpecialRemark(qualified);

        if (typeof updatePreview === 'function') updatePreview();
        if (typeof updateRiskPreview === 'function') updateRiskPreview();
        // 工作流预览联动：无锁状态/达标态变化会影响「跳过分配」预展示
        renderWorkflowPreview();
    }

    // 无锁判定文案写入特殊备注（幂等：先清旧再写新，成本未知不写，退出模式只清不写，用户手写内容保留）
    const NOLOCK_REMARK_OK = '满足无锁条件';
    const NOLOCK_REMARK_NO = '不满足无锁条件';

    // 从备注串中移除「整段等于」无锁文案的分段（按「；」切分，逐段精确比对）
    // 旧实现用 /^(.*?)(?:；)?(?:满足无锁条件|不满足无锁条件)(.*)$/ 全局抠字，
    // 会把用户手写的「客户说满足无锁条件的话就办」削成「客户说的话就办」。
    function stripNoLockRemark(text) {
        if (!text) return '';
        return unwrapSpecialRemark(text)
            .split('；')
            .map(seg => seg.trim())
            .filter(seg => seg && seg !== NOLOCK_REMARK_OK && seg !== NOLOCK_REMARK_NO)
            .join('；');
    }

    function syncNoLockSpecialRemark(qualified) {
        const input = document.getElementById('re-special-remark');
        if (!input) return;
        // 1. 先清旧文案（无论成本是否已知、无论是否退出模式，都要清）
        //    旧实现把「成本未知就 return」放在清理之前，导致清空成本后退出无锁时旧文案残留。
        const base = stripNoLockRemark(input.value);
        // 2. 成本未知时不写入判定（此时比例不可靠），只保留清理结果
        if (getNoLockRatioPercent() === null) {
            const next = wrapSpecialRemark(base);
            if (input.value !== next) input.value = next;
            return;
        }
        // 3. 无锁模式激活：追加当前文案（原值非空用「；」连接）；关闭时只清除不写入
        if (noLockModeActive) {
            const text = qualified ? NOLOCK_REMARK_OK : NOLOCK_REMARK_NO;
            input.value = wrapSpecialRemark(base ? base + '；' + text : text);
        } else {
            input.value = wrapSpecialRemark(base);
        }
    }

    // 退出无锁模式（手动关闭 / 切换订单时调用），恢复拓展开关进入前状态
    function exitNoLockMode() {
        if (!noLockModeActive) return;
        noLockModeActive = false;
        const expandSwitch = document.getElementById('re-rent-expand');
        const expandResultRow = document.querySelector('.re-expand-result-row');
        if (expandSwitch) {
            const restore = noLockExpandSnapshot === true && !isHuaweiSeries();
            if (expandSwitch.checked !== restore) {
                expandSwitch.checked = restore;
                expandSwitch.dispatchEvent(new Event('change'));
            } else if (expandResultRow) {
                // 开关状态未变时，无锁结果行显隐直接对齐开关（模式内曾按达标态直接改过）
                expandResultRow.classList.toggle('re-visible', restore);
            }
        }
        noLockOrderSnapshot = '';
        noLockExpandSnapshot = null;
        refreshNoLockUI();
    }

    // 激活期间数据变化（流水/成本/V4刷新）时重判：达标态切换（正常上锁行/无锁结果行/胶囊联动）
    function revalidateNoLock() {
        if (!noLockModeActive) return;
        refreshNoLockUI();
    }
    // ==================== 无锁模式 END ====================

    // ==================== 工作流预览（蛇形节点链） ====================
    let workflowNodesConfig = [];
    let workflowHideTimer = null;
    let wfMarchTimer = null;
    let wfCursor = -1;   // 蛇头游标：当前展示到第几个节点
    let wfState = [];    // 各节点真实结果 { key, doneText, real }
    let wfProcessing = false; // 自动处理进行中（预览重绘避让）

    const WF_ROW_SIZE = 2;      // 蛇形每行节点数（两列三行，避免超出格子宽度）
    const WF_STEP_FAST = 220;   // 已有结果时节点的滑过间隔(ms)

    // 初始化/重置工作流条：showZhima = 芝麻分节点是否参与本次流程；preview = 预览态（不启动蛇头爬行）
    function initWorkflowBar(showZhima, skipAssign, preview, skipZhima) {
        const bar = document.getElementById('re-workflow-bar');
        const wrap = document.getElementById('re-workflow-nodes');
        if (!bar || !wrap) return;

        clearTimeout(workflowHideTimer);
        clearTimeout(wfMarchTimer);

        // 预览态显示提示文字，处理进行中隐藏
        const hint = document.getElementById('re-workflow-hint');
        if (hint) hint.style.display = preview ? '' : 'none';

        const defs = [
            { key: 'copy', label: '复制预览', doneText: '已复制' },
            { key: 'assign', label: '客服分配', doneText: '已分配' },
            { key: 'remark', label: '客服备注', doneText: '已备注' },
            { key: 'risk', label: '风控备注', doneText: '已风控' },
            { key: 'zhima', label: '芝麻分', doneText: '已芝麻分' },
            { key: 'history', label: '记录历史', doneText: '已记录' }
        ];
        workflowNodesConfig = defs.filter(d => d.key !== 'zhima' || showZhima);
        wfState = workflowNodesConfig.map(d => {
            // 客服分配：无锁不达标时跳过（既有逻辑）
            if (d.key === 'assign' && skipAssign) return { key: d.key, doneText: d.doneText, real: { status: 'skipped', text: '跳过分配' } };
            // 芝麻分：无锁模式主动跳过（节点上链但标 skipped，hover 解释原因）
            if (d.key === 'zhima' && skipZhima) return { key: d.key, doneText: d.doneText, real: { status: 'skipped', text: '跳过芝麻分', title: '无锁模式不提交芝麻分' } };
            return { key: d.key, doneText: d.doneText, real: null };
        });
        wfCursor = -1;

        // 蛇形分行：偶数行左→右，奇数行右→左
        const rows = [];
        for (let i = 0; i < workflowNodesConfig.length; i += WF_ROW_SIZE) {
            rows.push(workflowNodesConfig.slice(i, i + WF_ROW_SIZE));
        }

        let html = '';
        rows.forEach((row, ri) => {
            const reverse = ri % 2 === 1;
            html += `<div class="re-wf-row${reverse ? ' re-wf-row-reverse' : ''}">`;
            row.forEach((d, i) => {
                const st = wfState.find(s => s.key === d.key);
                let cls = 'pending';
                let text = d.label;
                let titleAttr = '';
                if (st.real) { cls = st.real.status; text = st.real.text; if (st.real.title) titleAttr = ' title="' + st.real.title + '"'; }
                html += `<span class="re-workflow-node ${cls}" data-wf-key="${d.key}"${titleAttr}>${text}</span>`;
                if (i < row.length - 1) {
                    html += `<span class="re-workflow-link" data-wf-after="${d.key}"></span>`;
                }
            });
            html += `</div>`;
            // 行间转折竖线：接在上一行结束侧
            if (ri < rows.length - 1) {
                const side = ri % 2 === 0 ? 'right' : 'left';
                html += `<div class="re-wf-corner re-wf-corner-${side}" data-wf-corner-after="${row[row.length - 1].key}"></div>`;
            }
        });
        wrap.innerHTML = html;
        bar.classList.remove('re-workflow-hidden');

        wfProcessing = !preview;
        // 启动蛇头爬行（仅处理态）
        if (!preview) {
            wfMarchTimer = setTimeout(wfMarch, 250);
        }
    }

    // 预览态：按当前设置渲染点自动处理时将执行的工作流链（处理进行中不重绘）
    function renderWorkflowPreview() {
        if (wfProcessing) return;
        const skipAssign = noLockModeActive && !isNoLockQualified();
        initWorkflowBar(zhimaAutoSubmitEnabled && isLiushuiBaoEnabled(), skipAssign, true, noLockModeActive);
    }

    // 蛇头推进：按顺序逐节点点亮；有结果的快速定格滑过，无结果的保持 running 等真实回调
    function wfMarch() {
        wfMarchTimer = null;
        wfCursor++;
        if (wfCursor >= wfState.length) return;
        const st = wfState[wfCursor];
        const node = document.querySelector(`.re-workflow-node[data-wf-key="${st.key}"]`);
        if (st.real) {
            if (node) wfApplyFinal(st, node);
            wfMarchTimer = setTimeout(wfMarch, WF_STEP_FAST);
        } else if (node) {
            node.className = 're-workflow-node running';
        }
    }

    // 定格节点最终状态并点亮其后的连线/转折线
    function wfApplyFinal(st, node) {
        node.className = `re-workflow-node ${st.real.status}`;
        node.textContent = st.real.text;
        const link = document.querySelector(`.re-workflow-link[data-wf-after="${st.key}"]`);
        if (link) link.classList.add('lit');
        const corner = document.querySelector(`.re-wf-corner[data-wf-corner-after="${st.key}"]`);
        if (corner) corner.classList.add('lit');
    }

    // 更新节点真实结果：status = done | failed | skipped（running 由蛇头自动展示，忽略）
    function setWorkflowNode(key, status, text) {
        if (status === 'running') return;
        const st = wfState.find(s => s.key === key);
        if (!st || st.real) return;
        st.real = { status, text: text || st.doneText };
        // 蛇头正停在该节点：立即定格并继续爬
        if (wfCursor >= 0 && wfCursor < wfState.length && wfState[wfCursor].key === key) {
            const node = document.querySelector(`.re-workflow-node[data-wf-key="${key}"]`);
            if (node) wfApplyFinal(st, node);
            wfMarchTimer = setTimeout(wfMarch, WF_STEP_FAST);
        }
    }

    // 自动处理结束：5 秒后回到预览态（自动刷新开启时保持到页面刷新）
    // 注意：无论是否自动刷新，都必须先把 wfProcessing 置回 false，
    // 否则 renderWorkflowPreview 会一直因「处理进行中」而拒绝重绘，工作流条永久停摆
    function hideWorkflowBar() {
        wfProcessing = false;
        if (autoRefreshEnabled) return; // 页面即将 reload，保持展示（但状态已复位）
        clearTimeout(workflowHideTimer);
        workflowHideTimer = setTimeout(() => {
            renderWorkflowPreview();
        }, 5000);
    }

    // 流程提前终止（未取到客服名 / 异常 / 必填缺失）：复位处理态并回到预览态
    function abortWorkflow() {
        clearTimeout(workflowHideTimer);
        clearTimeout(wfMarchTimer);
        wfCursor = -1;
        wfState = [];
        wfProcessing = false;
        renderWorkflowPreview();
    }
    // ==================== 工作流预览 END ====================

    function fetchPageData() {
        try {
            const productCell = getCurrentProductCell();
            const productCellText = productCell ? productCell.textContent.trim() : '';
            const isValueAddedServiceOrder = productCellText.includes('增值服务订单号');

            if (isValueAddedServiceOrder && productCell) {
                const chainParagraph = Array.from(productCell.querySelectorAll('p'))
                    .find(p => /租机平台[：:]/.test(p.textContent || ''));
                const fullText = chainParagraph ? chainParagraph.textContent.trim() : '';
                const match = fullText.match(/租机平台[：:]\s*([\s\S]+)/);
                if (match && match[1]) {
                    cachedNewChainLink = '新链路：' + match[1].trim();
                }
            } else {
                cachedNewChainLink = null;
            }

            const customerCell = getCurrentCustomerCell();
            const auditStaffName = getCurrentAuditStaffName();
            cachedProductModel = readProductModel();
            syncHuaweiExpandRestriction();
            refreshAppStoreRestriction();
            const nameParagraph = customerCell
                ? Array.from(customerCell.querySelectorAll('p')).find(p => p.textContent.includes('姓名：'))
                : null;
            const name = nameParagraph
                ? Array.from(nameParagraph.childNodes)
                    .filter(node => node.nodeType === Node.TEXT_NODE)
                    .map(node => node.textContent)
                    .join('')
                    .trim()
                : '';
            const idCardEl = getCurrentIdCardElement();
            const idCard = idCardEl ? idCardEl.textContent.trim() : '';
            const model = getCurrentModelText();
            // 店铺名：兼容新版「店铺名称：xxx【xxx商家】」结构，过滤【】括号内容
            const shopParagraph = productCell
                ? Array.from(productCell.querySelectorAll('p'))
                    .find(p => /^店铺名称[：:]/.test(p.textContent.trim()))
                : null;
            let shop = '';
            if (shopParagraph) {
                const shopMatch = shopParagraph.textContent.trim().match(/^店铺名称[：:]\s*([\s\S]+)/);
                if (shopMatch && shopMatch[1]) {
                    shop = shopMatch[1].replace(/【[^】]*】/g, '').trim();
                }
            }

            let age = '';
            let gender = '';

            if (idCard.includes('*')) {
                // 身份证未解密：只认「本单已解密」缓存（换单时 resetOrderFields 会清空），
                // 不再用掩码位猜性别，也不沿用上一位客户的值——未知就显示为空
                if (cachedAge !== null) {
                    age = cachedAge;
                }
                if (cachedGender !== null) {
                    gender = cachedGender;
                }
            } else {
                age = calculateAge(idCard);
                gender = getGenderFromIdCard(idCard);
                cachedAge = age;
                cachedGender = gender;
            }

            // 解析不到就是未知（''），不得用兜底数字冒充真实值：否则全员命中「复购客户」
            let orderCount = '';
            try {
                const containerEl = customerCell;
                if (containerEl) {
                    const containerText = containerEl.textContent || containerEl.innerText || '';
                    const match = containerText.match(/待审核订单数[：:]\s*(\d+)/);
                    if (match && match[1]) {
                        orderCount = match[1];
                    }
                }
            } catch (e) {
            }

            function cleanText(text) {
                if (!text) return '';
                let cleaned = text;
                const labelPatterns = [
                    /^姓名[：:]\s*/i,
                    /^用户机型[：:]\s*/i,
                    /^机型[：:]\s*/i,
                    /^店铺[：:]\s*/i,
                    /^年龄[：:]\s*/i,
                    /^性别[：:]\s*/i
                ];
                labelPatterns.forEach(pattern => {
                    cleaned = cleaned.replace(pattern, '');
                });
                const blockWords = ['已收录', '未收录', '已认证', '未认证'];
                blockWords.forEach(word => {
                    cleaned = cleaned.replace(new RegExp(word, 'g'), '');
                });
                return cleaned.trim();
            }

            const cleanName = cleanText(name);
            const cleanModel = cleanText(model);
            const cleanShop = cleanText(shop);

            cachedName = cleanName;
            cachedShop = cleanShop;

            const headerDataEl = panel.querySelector('.re-header-data');
            if (headerDataEl) {
                const orderCountNum = parseInt(orderCount, 10) || 0;
                const ageNum = parseInt(age, 10) || 0;
                let displayText = '<span class="re-new-chain-link">客户办单：' + (orderCount || '--') + '次</span>';
                if (cleanName) {
                    if (cachedNewChainLink) {
                        displayText += ' <span class="re-new-chain-link">' + cachedNewChainLink + '</span>';
                    }
                    displayText += ' ' + cleanName;
                    if (gender) {
                        displayText += '（' + gender + '）';
                    }
                }
                if (age) {
                    displayText += ' ' + age + '岁';
                }
                if (cleanModel) {
                    displayText += ' ' + cleanModel;
                }
                if (cleanShop) {
                    displayText += '【' + cleanShop + '】';
                }
                headerDataEl.innerHTML = displayText;
                // 顶栏截断显示，悬停 title 可看全文
                headerDataEl.title = headerDataEl.textContent;

                if (orderCountNum > CONFIG.THRESHOLD.repeatCustomer) {
                    headerDataEl.classList.remove('highlight-gold');
                    void headerDataEl.offsetWidth;
                    headerDataEl.classList.add('highlight-gold');
                }

                if (ageNum >= CONFIG.THRESHOLD.overageAge) {
                    showTooltip('超龄顾客', window.innerWidth / 2, window.innerHeight / 2);
                }
            }

            const auditStaffNameEl = document.getElementById('re-audit-staff-name');
            if (auditStaffNameEl) auditStaffNameEl.textContent = auditStaffName || '--';
            const auditStaffCopyEl = document.getElementById('re-audit-staff-copy');
            if (auditStaffCopyEl) {
                auditStaffCopyEl.title = auditStaffName
                    ? '点击复制：审单客服【' + auditStaffName + '】'
                    : '未获取到审单客服';
            }
        } catch (e) {
        }
    }

    async function queryRepeatOrders() {
        // 身份证号获取（参考授权页源码 td .id-card span）
        const idCardEl = getCurrentIdCardElement();
        const idCard = idCardEl ? idCardEl.textContent.trim() : '';

        if (!idCard) {
            alert('未获取到顾客身份证号');
            return;
        }
        if (idCard.includes('*')) {
            alert('身份证号未解密，请先点击原页面「查看」按钮解密后再查询');
            return;
        }

        const listEl = document.getElementById('re-repeat-orders-list');
        const titleEl = document.getElementById('re-repeat-orders-title');
        const modalEl = document.getElementById('re-repeat-orders-modal');
        if (!listEl || !modalEl) return;

        if (titleEl) titleEl.textContent = '历史订单查询中...';
        listEl.innerHTML = '<div class="re-model-order-empty">查询中...</div>';
        modalEl.classList.add('re-modal-visible');
        document.getElementById('re-bill-panel-body').innerHTML =
            '<div class="re-bill-panel-empty">点击订单卡片右侧「账单」按钮<br>在此查看扣款信息</div>';

        try {
            const url = 'https://backendproenv.aixzu.com/order/index?out_order_no=&sjmm_out_order_no=&name=&mobile=&id_card='
                + encodeURIComponent(idCard)
                + '&imei=&serial_number=&min_create_time=';
            const resp = await fetch(url, { credentials: 'include' });
            const html = await resp.text();

            const doc = new DOMParser().parseFromString(html, 'text/html');
            const rows = doc.querySelectorAll('#table tbody tr');
            const orders = [];

            rows.forEach(tr => {
                const orderCell = tr.querySelector('td:nth-child(2)');
                if (!orderCell) return;
                const text = orderCell.textContent || '';
                const orderNoMatch = text.match(/订单号[：:]\s*(\d+)/);
                if (!orderNoMatch) return;
                const modelMatch = text.match(/商品信息[：:]\s*([\s\S]*?)(?=IMEI|序列号|来源|$)/);
                const serialMatch = text.match(/序列号[：:]\s*([^\n]+)/);
                const shopMatch = text.match(/店铺[：:]\s*([^\n]+)/);
                const stateMatch = text.match(/状态[：:]\s*([^\n]+)/);
                orders.push({
                    orderNo: orderNoMatch[1],
                    model: modelMatch ? modelMatch[1].trim() : '',
                    serial: serialMatch ? serialMatch[1].trim() : '',
                    shop: shopMatch ? shopMatch[1].trim() : '',
                    state: stateMatch ? stateMatch[1].trim() : ''
                });
            });

            if (titleEl) titleEl.textContent = '历史订单（' + orders.length + '条）';
            listEl.innerHTML = '';

            if (!orders.length) {
                listEl.innerHTML = '<div class="re-model-order-empty">无历史订单</div>';
                return;
            }

            // 场景①：用户机型 vs 下单机型（订单加载时已比对，主面板"设备相同"胶囊）
            // 场景②：本单机型 vs 历史订单机型（点复购客户查询后比对）
            // 任一命中 → 弹窗警示 + 匹配序列号标红；②命中 → 主面板补显"历史同机型"胶囊
            const orderToken = extractModelToken(cachedProductModel);
            const sameDeviceSuspect = isSameDeviceModel();
            // 当前订单号：面板占位时回退到行内「查看」按钮的 dataset.id，避免当前单被当历史单误判
            const currentOrderNo = getPanelOrderNo()
                || (getCurrentOrderRow()?.querySelector('button.show-sensitive-data')?.dataset.id || '');
            const historyMatched = orders.filter(o =>
                o.orderNo !== currentOrderNo
                && orderToken && extractModelToken(o.model) === orderToken
            );
            // 主面板补显"历史同机型"胶囊（场景②命中时；动态追加到拓展业务胶囊区，订单切换时随胶囊区重建消失）
            if (historyMatched.length) {
                const expandBadgeEl = document.getElementById('re-expand-restrict-badge');
                if (expandBadgeEl && !expandBadgeEl.querySelector('.re-history-same-model')) {
                    const span = document.createElement('span');
                    span.className = 're-same-model-badge re-history-same-model';
                    span.title = '本单机型与历史订单机型相同：' + historyMatched.map(o => o.orderNo).join('、');
                    span.textContent = '历史同机型';
                    expandBadgeEl.appendChild(span);
                    expandBadgeEl.style.display = 'inline-flex';
                }
            }

            if (sameDeviceSuspect || historyMatched.length) {
                const badge = document.createElement('span');
                badge.className = 're-same-model-badge';
                const parts = [];
                if (sameDeviceSuspect) parts.push('用户机型与本单机型相同');
                if (historyMatched.length) parts.push('历史订单存在相同机型：' + historyMatched.map(o => o.orderNo).join('、'));
                badge.textContent = sameDeviceSuspect && historyMatched.length
                    ? '客户疑似办理相同设备'
                    : (sameDeviceSuspect ? '客户疑似办理相同设备' : '历史订单存在相同机型');
                badge.title = parts.join('；');
                titleEl.appendChild(badge);
            }

            orders.forEach(order => {
                const isCurrent = order.orderNo === currentOrderNo;
                const highlightSerial = !isCurrent
                    && orderToken && extractModelToken(order.model) === orderToken;
                // 状态非「已买断」→ 订单号标红 + 右侧红色「未完结」胶囊
                const isUnfinished = (order.state || '').trim() !== '已买断';
                const item = document.createElement('div');
                item.className = 're-model-order-item' + (isCurrent ? ' re-model-order-current' : '');
                item.innerHTML = '<div class="re-model-order-info">'
                    + '<div class="re-model-order-name">订单号：<span class="' + (isUnfinished ? 're-repeat-order-no-red' : '') + '">' + order.orderNo + '</span>' + (isUnfinished ? '<span class="re-repeat-unfinished-badge" data-order="' + order.orderNo + '" title="点击追加到特殊备注">未完结</span>' : '') + (isCurrent ? '<span class="re-current-order-badge">当前单</span>' : '') + '</div>'
                    + '<div class="re-repeat-order-fields">'
                    + '<div>机型：<span class="re-repeat-strong">' + (order.model || '—') + '</span></div>'
                    + '<div>状态：<span class="re-repeat-strong">' + (order.state || '—') + '</span></div>'
                    + '<div>店铺：<span class="re-repeat-strong">' + (order.shop || '—') + '</span></div>'
                    + '<div>序列号：<span class="re-serial-clickable' + (highlightSerial ? ' re-repeat-serial' : '') + '">' + (order.serial || '—') + '</span></div>'
                    + '</div></div>'
                    + '<div class="re-repeat-order-actions">'
                    + '<button class="re-btn-sm re-btn-sm-primary" data-order="' + order.orderNo + '" data-type="auth">面审</button>'
                    + '<button class="re-btn-sm" data-order="' + order.orderNo + '" data-type="bill">账单</button>'
                    + '</div>';
                listEl.appendChild(item);
            });

            listEl.querySelectorAll('button[data-order]').forEach(btn => {
                btn.addEventListener('click', async function(e) {
                    e.stopPropagation();
                    const orderNo = this.getAttribute('data-order');
                    const type = this.getAttribute('data-type');
                    if (type === 'auth') {
                        const targetUrl = 'https://backendproenv.aixzu.com/app-pre-auth-order/index?operation_type=0&source=-1&rent_plan=-1&business_type=-1&state=-2&staff_id=&video_review_staff_id=0&sort_key=auth_time&name=&out_order_no='
                            + encodeURIComponent(orderNo)
                            + '&mobile=&store_name=&sub_store_name=&salesman=&auth_no=&min_create_time=&max_create_time=';
                        window.open(targetUrl, '_blank');
                    } else {
                        // 账单：抓取扣款信息展示在弹窗右侧账单详情面板
                        await showBillPanel(orderNo, this);
                    }
                });
            });

            // 未完结胶囊点击 → 追加特殊备注：{订单号} 未完结，需要完结此订单
            listEl.querySelectorAll('.re-repeat-unfinished-badge').forEach(el => {
                el.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const orderNo = this.getAttribute('data-order');
                    const input = document.getElementById('re-special-remark');
                    if (!input || !orderNo) return;
                    const entry = orderNo + ' 未完结，需要完结此订单';
                    if (unwrapSpecialRemark(input.value).includes(entry)) {
                        showSuccessToast('该订单已在特殊备注中');
                        return;
                    }
                    const current = unwrapSpecialRemark(input.value).replace(/[；;]\s*$/, '');
                    input.value = wrapSpecialRemark(current ? current + '；' + entry : entry);
                    showSuccessToast('已追加到特殊备注：' + entry);
                    // 联动预览（对齐序列号点击的现有做法）
                    if (typeof updatePreview === 'function') updatePreview();
                });
            });

            // 序列号点击 → 追加特殊备注：{序列号} 此序列号不办理
            listEl.querySelectorAll('.re-serial-clickable').forEach(el => {
                const serial = el.textContent.trim();
                if (!serial || serial === '—') return;
                el.title = '点击追加到特殊备注';
                el.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const input = document.getElementById('re-special-remark');
                    if (!input) return;
                    const entry = serial + ' 此序列号不办理';
                    if (unwrapSpecialRemark(input.value).includes(entry)) {
                        showSuccessToast('该序列号已在特殊备注中');
                        return;
                    }
                    const current = unwrapSpecialRemark(input.value).replace(/[；;]\s*$/, '');
                    input.value = wrapSpecialRemark(current ? current + '；' + entry : entry);
                    showSuccessToast('已追加到特殊备注：' + entry);
                });
            });
        } catch (e) {
            if (titleEl) titleEl.textContent = '历史订单查询失败';
            listEl.innerHTML = '<div class="re-model-order-empty">查询失败，请重试</div>';
        }
    }

    // 抓取账单页【扣款信息】列，结构化逐行展示在弹窗右侧账单详情面板；按订单号缓存
    const billCache = {};

    function billOverdueDays(expected, actual) {
        if (!expected || !actual) return null;
        const p = s => { const m = s.match(/(\d{4})-(\d{2})-(\d{2})/); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : null; };
        const e = p(expected), a = p(actual);
        if (e === null || a === null) return null;
        return Math.round((a - e) / 86400000);
    }

    async function showBillPanel(orderNo, btn) {
        const bodyEl = document.getElementById('re-bill-panel-body');
        if (!bodyEl) return;

        const billUrl = 'https://backendproenv.aixzu.com/bill/index?out_order_no='
            + encodeURIComponent(orderNo)
            + '&mobile=&start_time=&end_time=&create_time=&pay_status=-1';

        function render(items) {
            if (!items) {
                bodyEl.innerHTML = '<div class="re-bill-panel-empty">账单信息获取失败<br>请重试</div>';
                return;
            }
            if (!items.length) {
                bodyEl.innerHTML = '<div class="re-bill-order-no">订单号：' + orderNo + '</div>'
                    + '<div class="re-bill-panel-empty">无账单记录</div>';
                return;
            }
            let inner = '<div class="re-bill-order-no">订单号：' + orderNo + '</div>';
            items.forEach(item => {
                const statusCls = item.status === '未支付' ? 're-bill-warn' : 're-bill-paid';
                const od = billOverdueDays(item.expected, item.actual);
                let odHtml;
                if (od === null) odHtml = '—';
                else if (od > 0) {
                    // 逾期天数可点击 → 追加其他备注：{订单号} {第几期} {逾期几天}
                    const periodLabel = item.period && /^\d+\s*\/\s*\d+$/.test(item.period)
                        ? '第' + item.period.split('/')[0].trim() + '期'
                        : (item.period || '会员期');
                    const entry = orderNo + ' ' + periodLabel + ' 逾期' + od + '天';
                    odHtml = '<span class="re-bill-warn re-bill-overdue-click" data-entry="' + entry.replace(/"/g, '&quot;') + '" title="点击追加到其他备注">' + od + '天</span>';
                }
                else odHtml = '0天';
                inner += '<div class="re-bill-item">'
                    + '<div class="re-bill-item-head"><span class="re-bill-period">' + (item.period || '账单') + '</span><span class="' + statusCls + '">[' + item.status + ']</span></div>'
                    + '<div class="re-bill-line">预计扣款日：' + (item.expected || '—') + '</div>'
                    + '<div class="re-bill-line">实际扣款日：' + (item.actual || '—') + '</div>'
                    + '<div class="re-bill-line">账单金额：' + (item.amount || '—') + '</div>'
                    + '<div class="re-bill-line">实付金额：' + (item.paid || '—') + '</div>'
                    + '<div class="re-bill-line">扣款次数：' + (item.attempts || '0') + '</div>'
                    + '<div class="re-bill-line">逾期天数：' + odHtml + '</div>'
                    + '</div>';
            });
            inner += '<div class="re-bill-jump">点击跳转 查看原账单</div>';
            bodyEl.innerHTML = inner;
            bodyEl.querySelector('.re-bill-jump')?.addEventListener('click', function() {
                window.open(billUrl, '_blank');
            });
            bodyEl.querySelectorAll('.re-bill-overdue-click').forEach(el => {
                el.addEventListener('click', function() {
                    const entry = this.getAttribute('data-entry');
                    const input = document.getElementById('re-other-remark');
                    if (!input || !entry) return;
                    if (input.value.includes(entry)) {
                        showSuccessToast('该逾期记录已在其他备注中');
                        return;
                    }
                    input.value = input.value ? input.value.replace(/[；;]\s*$/, '') + '；' + entry : entry;
                    showSuccessToast('已追加到其他备注：' + entry);
                });
            });
        }

        if (billCache[orderNo]) {
            render(billCache[orderNo]);
            return;
        }

        const originalText = btn.textContent;
        btn.disabled = true;
        btn.textContent = '查询中...';
        bodyEl.innerHTML = '<div class="re-bill-loading">账单查询中...</div>';

        try {
            const resp = await fetch(billUrl, { credentials: 'include' });
            const html = await resp.text();
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const rows = doc.querySelectorAll('#table tbody tr');

            const get = (text, re) => { const m = text.match(re); return m ? m[1].trim() : ''; };
            const items = [];
            rows.forEach(tr => {
                const tds = tr.querySelectorAll('td');
                if (tds.length < 9) return;
                const period = (tds[3]?.textContent || '').replace(/\s+/g, ' ').trim();
                const billInfo = (tds[7]?.textContent || '').replace(/\s+/g, ' ').trim();
                const status = (tds[8]?.textContent || '').trim();
                if (!billInfo) return;
                items.push({
                    period: period,
                    status: status,
                    expected: get(billInfo, /预计扣款日[：:]\s*([\d\-:.\s]*\d)/),
                    actual: get(billInfo, /实际扣款日[：:]\s*([\d\-:.\s]*\d)/),
                    amount: get(billInfo, /账单金额[：:]\s*([\d.,]+\s*元?)/),
                    paid: get(billInfo, /实付金额[：:]\s*([\d.,]+\s*元?)/),
                    attempts: get(billInfo, /扣款次数[：:]\s*(\d+)/)
                });
            });

            billCache[orderNo] = items;
            render(items);
        } catch (e) {
            render(null);
        } finally {
            btn.disabled = false;
            btn.textContent = originalText;
        }
    }

    (function initRepeatOrdersModal() {
        const modalEl = document.getElementById('re-repeat-orders-modal');
        const closeBtn = document.getElementById('re-repeat-orders-close');
        if (!modalEl) return;
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modalEl.classList.remove('re-modal-visible');
            });
        }
        modalEl.addEventListener('click', (e) => {
            if (e.target === modalEl) {
                modalEl.classList.remove('re-modal-visible');
            }
        });
    })();

    function fetchProductData() {
        try {
            const tdEl = getCurrentProductCell();
            const tdText = tdEl ? tdEl.textContent || tdEl.innerText : '';

            function findShopRemark(text, label) {
                const regex = new RegExp(label + '[：:]\\s*([\\s\\S]+?)(?=\\s*(?:店铺注册时间|店铺订单通过数|店铺订单逾期率|店铺订单离线率|商家奖励))', 'i');
                const match = text.match(regex);
                return match ? match[1].trim() : '';
            }

            function findNumberAfterLabel(text, label) {
                const regex = new RegExp(label + '[：:]\\s*([\\d.]+)', 'i');
                const match = text.match(regex);
                return match ? match[1].trim() : '';
            }

            // 按标签文本查找行（替代位置索引 XPath）：页面可能插入「租赁计划」等非常规行导致位置漂移
            const tdPTexts = tdEl ? Array.from(tdEl.querySelectorAll('p')).map(p => (p.textContent || '').trim()) : [];
            function findPTextByLabel(label) {
                return tdPTexts.find(t => t.startsWith(label + '：') || t.startsWith(label + ':')) || '';
            }

            const productModel = readProductModel();
            cachedProductModel = productModel;

            // 新版列表页不再有独立「最低首付」行，改用订单金额区的「首付预算」
            const orderRow = tdEl ? tdEl.closest('tr') : null;
            const amountCell = orderRow ? orderRow.querySelector('td:nth-child(5)') : null;
            const amountText = amountCell ? amountCell.textContent.trim() : '';
            const minDownPaymentMatch = amountText.match(/首付预算[：:]\s*([\d.]+)/);
            const minDownPayment = minDownPaymentMatch ? minDownPaymentMatch[1] : '';

            const packageInfo1Text = findPTextByLabel('套餐');
            const packageInfo1Match = packageInfo1Text.match(/【([^】]+)】/);
            const packageInfo1 = packageInfo1Match ? packageInfo1Match[1] : '';

            const memoryMatch = packageInfo1Text.match(/内存[：:]\s*(\d+)/i);
            const memory = memoryMatch ? memoryMatch[1] : '';

            const packageInfo2Text = findPTextByLabel('来源');
            const packageInfo2Match = packageInfo2Text.match(/【([^】]+)】/);
            const packageInfo2 = packageInfo2Match ? packageInfo2Match[1] : '';

            let packageInfo = '';
            if (packageInfo1 && packageInfo2) {
                packageInfo = packageInfo1 + ' ' + packageInfo2;
            } else if (packageInfo1) {
                packageInfo = packageInfo1;
            } else if (packageInfo2) {
                packageInfo = packageInfo2;
            }
            cachedPackageInfo = packageInfo;
            syncHuaweiExpandRestriction();
            refreshAppStoreRestriction();

            const shopOrderCount = findNumberAfterLabel(tdText, '店铺订单通过数');

            const shopRemarkText = (findPTextByLabel('店铺备注') || '').replace(/^店铺备注[：:]\s*/, '').trim();

            const shopCategoryText = findPTextByLabel('店铺名称');
            const shopCategory = shopCategoryText.includes('出资商家') ? '出资商家' : '普通商家';

            const shopOverdue = findNumberAfterLabel(tdText, '店铺订单逾期率');

            const shopOffline = findNumberAfterLabel(tdText, '店铺订单离线率');

            // 新版列表的订单金额区直接带「成本」，作为手机成本（后续如能取到费用信息会再覆盖）
            const phoneCostMatch = amountText.match(/成本[：:]\s*([\d.]+)/);
            const phoneCostFromRow = phoneCostMatch ? phoneCostMatch[1] : '';
            if (phoneCostFromRow) {
                const phoneCostInput = document.getElementById('re-phone-cost');
                if (phoneCostInput) {
                    phoneCostInput.value = phoneCostFromRow;
                    updatePricePlaceholder();
                    if (typeof revalidateNoLock === 'function') revalidateNoLock();
                }
            }

            const storeIdMatch = tdText.match(/store_id=(\d+)/);
            const storeId = storeIdMatch ? storeIdMatch[1] : '';

            const productInfoEl = document.getElementById('re-product-info');
            if (productInfoEl && productModel) {
                let displayProductModel = productModel;
                if (memory) {
                    displayProductModel += ' (' + memory + 'GB)';
                }
                productInfoEl.textContent = displayProductModel;
            }

            const minDownPaymentEl2 = document.getElementById('re-min-down-payment');
            if (minDownPaymentEl2 && minDownPayment) {
                minDownPaymentEl2.textContent = '¥' + minDownPayment;
            }

            const packageInfoEl = document.getElementById('re-package-info');
            if (packageInfoEl && packageInfo) {
                packageInfoEl.textContent = packageInfo;
            }

            const expandBusinessTitleEl = document.getElementById('re-expand-business-title');
            const expandTitleTextEl = expandBusinessTitleEl ? expandBusinessTitleEl.querySelector('.re-expand-title-text') : null;
            const expandBadgeEl = document.getElementById('re-expand-restrict-badge');
            let newTitle = '拓展业务';
            if (packageInfo) {
                // 全文搜索「X折/X.X折」：兼容折字不在末尾（多段套餐拼接）、后缀文字（折起/折优惠）、小数折
                const discountMatch = packageInfo.match(/(\d+(?:\.\d+)?)折/);
                if (discountMatch) {
                    newTitle = '拓展业务（' + discountMatch[1] + '折）';
                    cachedDiscount = parseFloat(discountMatch[1]) / 10;
                } else {
                    cachedDiscount = null;
                }
            } else {
                cachedDiscount = null;
            }
            if (expandTitleTextEl) expandTitleTextEl.textContent = newTitle;
            // 标题右侧胶囊：超龄客户 / 复购客户（复购可点击查询历史订单）
            if (expandBadgeEl) {
                let badges = '';
                if (isSameDeviceModel()) badges += '<span class="re-same-model-badge" title="用户机型与本单机型相同，客户疑似办理相同设备">设备相同</span>';
                // 超龄/复购直接按阈值计算（header 胶囊已移除，不再从 headerText 判断）
                // 解析不到（显示 --）时 orderCountNum 为 0，不得命中复购
                const headerText = panel.querySelector('.re-header-data')?.textContent || '';
                const orderCountMatch = headerText.match(/客户办单[：:](\d+)次/);
                const orderCountNum = orderCountMatch ? parseInt(orderCountMatch[1], 10) : 0;
                const ageMatch = headerText.match(/(\d+)岁/);
                const ageNum = ageMatch ? parseInt(ageMatch[1], 10) : 0;
                if (ageNum > CONFIG.THRESHOLD.overageAge) badges += '<span class="re-overage-customer">超龄客户</span>';
                if (orderCountNum > 0 && orderCountNum >= CONFIG.THRESHOLD.repeatCustomer) badges += '<span class="re-repeat-customer" title="点击查询历史订单">复购客户</span>';
                expandBadgeEl.innerHTML = badges;
                expandBadgeEl.style.display = badges ? 'inline-flex' : 'none';
                expandBadgeEl.style.pointerEvents = 'auto';
                expandBadgeEl.onclick = null;
                expandBadgeEl.onclick = function(e) {
                    if (e.target.classList.contains('re-repeat-customer')) {
                        queryRepeatOrders();
                    }
                };

                // 胶囊区重建后补回机型限制、AppStore 管控和无锁状态。
                syncHuaweiExpandRestriction();
                if (noLockModeActive) refreshNoLockUI();
                refreshAppStoreRestriction();
            }

            updatePricePlaceholder();

            const shopOrderCountEl2 = document.getElementById('re-shop-order-count');
            if (shopOrderCountEl2 && shopOrderCount) {
                shopOrderCountEl2.textContent = shopOrderCount + ' 次';
            }

            const shopRemarkEl2 = document.getElementById('re-shop-remark');
            if (shopRemarkEl2) {
                if (shopRemarkText) {
                    if (shopRemarkText.length > CONFIG.THRESHOLD.shopRemarkTruncate) {
                        shopRemarkEl2.textContent = shopRemarkText.substring(0, CONFIG.THRESHOLD.shopRemarkTruncate) + '...';
                        shopRemarkEl2.classList.add('re-remark-truncated');
                        shopRemarkEl2.setAttribute('data-full-text', shopRemarkText);
                        shopRemarkEl2.setAttribute('title', '点击查看完整内容');
                    } else {
                        shopRemarkEl2.textContent = shopRemarkText;
                        shopRemarkEl2.classList.remove('re-remark-truncated');
                        shopRemarkEl2.removeAttribute('data-full-text');
                        shopRemarkEl2.removeAttribute('title');
                    }
                } else {
                    shopRemarkEl2.textContent = '暂无备注';
                    shopRemarkEl2.classList.remove('re-remark-truncated');
                    shopRemarkEl2.removeAttribute('data-full-text');
                    shopRemarkEl2.removeAttribute('title');
                }
            }

            const shopCategoryEl2 = document.getElementById('re-shop-category');
            if (shopCategoryEl2) {
                shopCategoryEl2.textContent = shopCategory;
                if (shopCategory === '出资商家') {
                    shopCategoryEl2.classList.add('re-value-danger');
                } else {
                    shopCategoryEl2.classList.remove('re-value-danger');
                }
            }

            const shopOverdueEl = document.getElementById('re-shop-overdue');
            if (shopOverdueEl && shopOverdue) {
                shopOverdueEl.textContent = shopOverdue + '%';
                const overdueValue = parseFloat(shopOverdue);
                shopOverdueEl.classList.remove('re-value-success', 're-value-warning', 're-value-danger');
                if (overdueValue > 6) {
                    shopOverdueEl.classList.add('re-value-danger');
                } else if (overdueValue > 3) {
                    shopOverdueEl.classList.add('re-value-warning');
                } else {
                    shopOverdueEl.classList.add('re-value-success');
                }

                shopOverdueEl.onclick = function() {
                    const tdEl = getCurrentProductCell();
                    const viewLink = tdEl ? tdEl.querySelector('a.show-overdue-data') : null;
                    if (viewLink) {
                        openLayerLink(viewLink);
                    }
                };
            }

            const shopOfflineEl2 = document.getElementById('re-shop-offline');
            if (shopOfflineEl2 && shopOffline) {
                shopOfflineEl2.textContent = shopOffline + '%';
                const offlineValue = parseFloat(shopOffline);
                shopOfflineEl2.classList.remove('re-value-success', 're-value-warning', 're-value-danger');
                if (offlineValue > 7) {
                    shopOfflineEl2.classList.add('re-value-danger');
                } else if (offlineValue > 4) {
                    shopOfflineEl2.classList.add('re-value-warning');
                } else {
                    shopOfflineEl2.classList.add('re-value-success');
                }

                shopOfflineEl2.onclick = function() {
                    const tdEl = getCurrentProductCell();
                    const viewLink = tdEl ? tdEl.querySelector('a.show-offline-data') : null;
                    if (viewLink) {
                        openLayerLink(viewLink);
                    }
                };
            }

            const deviceModelEl = document.getElementById('re-device-model');
            if (deviceModelEl && productModel) {
                let displayProductModel = productModel;
                if (memory) {
                    displayProductModel += ' (' + memory + 'GB)';
                }
                deviceModelEl.textContent = displayProductModel;
            }

            fetchRegulatoryRecyclingPrice().then(function(price) {
                const devicePriceEl = document.getElementById('re-device-price');
                if (devicePriceEl && price) {
                    devicePriceEl.textContent = '¥' + price;
                    devicePriceEl.style.color = '#38a169';
                    devicePriceEl.style.fontWeight = '500';
                }
            }).catch(function() {
            });
        } catch (e) {
        }
    }

    function fetchRegulatoryRecyclingPrice() {
        return new Promise((resolve, reject) => {
            const externalOutOrderNoEl = document.querySelector('a[data-external_out_order_no]');
            if (!externalOutOrderNoEl) {
                reject(new Error('未找到订单号元素'));
                return;
            }
            const externalOutOrderNo = externalOutOrderNoEl.getAttribute('data-external_out_order_no');
            if (!externalOutOrderNo) {
                reject(new Error('订单号为空'));
                return;
            }

            const baseUrl = window.location.origin + '/';
            const url = `${baseUrl}order-audit/show-sensitive-data?external_out_order_no=${encodeURIComponent(externalOutOrderNo)}`;

            const xhr = new XMLHttpRequest();
            xhr.open('GET', url, true);
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');

            xhr.onreadystatechange = function() {
                if (xhr.readyState === 4) {
                    if (xhr.status === 200) {
                        try {
                            const response = JSON.parse(xhr.responseText);
                            if (response.hasOwnProperty('regulatory_recycling_price')) {
                                resolve(response.regulatory_recycling_price);
                            } else {
                                reject(new Error('响应数据中未找到监管回收价格字段'));
                            }
                        } catch (parseError) {
                            reject(new Error('解析响应数据失败'));
                        }
                    } else {
                        reject(new Error(`请求失败，状态码: ${xhr.status}`));
                    }
                }
            };

            xhr.onerror = function() {
                reject(new Error('网络请求失败'));
            };

            xhr.send();
        });
    }

    function fetchOrderData() {
        try {
            const orderNo = readCurrentOrderNo();
            const orderNoEl = document.getElementById('re-order-no');
            if (orderNoEl) {
                const prevOrderNo = getPanelOrderNo();
                orderNoEl.textContent = orderNo || '【无参数】';
                // 无锁模式每单重置：订单号变化时自动退出
                if (noLockModeActive && noLockOrderSnapshot && orderNo !== noLockOrderSnapshot) {
                    exitNoLockMode();
                }
                // 流水宝开关每单重置：切单后新客户默认未开启
                if (prevOrderNo !== orderNo) {
                    resetLiushuiBaoSwitch();
                    // 换单先把上一单的抓取结果归位为未知态，避免金额/机型/年龄性别串单
                    resetOrderFields();
                    // 工作流条随切单终止本次流程，回到预览态
                    clearTimeout(workflowHideTimer);
                    clearTimeout(wfMarchTimer);
                    wfCursor = -1;
                    wfState = [];
                    wfProcessing = false;
                    renderWorkflowPreview();
                }
            }
        } catch (e) {
        }
    }

    function refreshOrderRiskData() {
        const orderNo = getPanelOrderNo();

        if (!orderNo || orderNo !== readCurrentOrderNo()) {
            return;
        }

        const requestGeneration = ++riskRequestGeneration;
        const isCurrentRequest = () => requestGeneration === riskRequestGeneration
            && orderNo === getPanelOrderNo() && orderNo === readCurrentOrderNo();
        appStoreRiskOrderNo = '';
        appStoreRiskText = '';
        const refreshIcon = document.getElementById('re-order-refresh');
        if (refreshIcon) {
            refreshIcon.style.animation = 're-spin 1s linear infinite';
        }

        const newRentDisplay = document.getElementById('re-new-rent');
        const todayApplyDisplay = document.getElementById('re-today-apply');
        const day7ApplyDisplay = document.getElementById('re-7day-apply');
        const day30ApplyDisplay = document.getElementById('re-30day-apply');
        const riskLevelDisplay = document.getElementById('re-risk-level');
        const v4RiskDisplay = document.getElementById('re-v4-risk');
        const legalStatusDisplay = document.getElementById('re-legal-status');

        if (newRentDisplay) newRentDisplay.textContent = '';
        if (todayApplyDisplay) todayApplyDisplay.textContent = '';
        if (day7ApplyDisplay) day7ApplyDisplay.textContent = '';
        if (day30ApplyDisplay) day30ApplyDisplay.textContent = '';
        if (riskLevelDisplay) riskLevelDisplay.textContent = '';
        if (v4RiskDisplay) v4RiskDisplay.textContent = '';
        if (legalStatusDisplay) legalStatusDisplay.textContent = '';
        refreshAppStoreRestriction();

        const multiRentUrl = CONFIG.API.BASE_URL + CONFIG.API.ENDPOINTS.multiRentRisk + '?out_order_no=' + orderNo;
        const v4RiskUrl = CONFIG.API.BASE_URL + CONFIG.API.ENDPOINTS.v4Risk + '?out_order_no=' + orderNo;
        const legalUrl = CONFIG.API.BASE_URL + CONFIG.API.ENDPOINTS.legalStatus + '?out_order_no=' + orderNo;

        if (typeof GM_xmlhttpRequest === 'undefined') {
            if (refreshIcon) refreshIcon.style.animation = '';
            return;
        }

        let completedRequests = 0;
        const totalRequests = 3;

        function checkAllCompleted() {
            if (!isCurrentRequest()) return;
            completedRequests++;
            if (completedRequests >= totalRequests) {
                if (refreshIcon) refreshIcon.style.animation = '';
            }
        }

        GM_xmlhttpRequest({
            method: 'GET',
            url: multiRentUrl,
            onload: function(response) {
                if (!isCurrentRequest()) return;
                try {
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(response.responseText, 'text/html');

                    const newRentEl = doc.evaluate('/html/body/div[2]/div/table/tbody/tr[4]/td[2]', doc, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
                    const newRent = newRentEl ? newRentEl.textContent.trim() : '';

                    const todayApplyEl = doc.evaluate('/html/body/div[2]/div/table/tbody/tr[5]/td[2]', doc, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
                    const todayApply = todayApplyEl ? todayApplyEl.textContent.trim() : '';

                    const day7ApplyEl = doc.evaluate('/html/body/div[2]/div/table/tbody/tr[6]/td[2]', doc, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
                    const day7Apply = day7ApplyEl ? day7ApplyEl.textContent.trim() : '';

                    const day30ApplyEl = doc.evaluate('/html/body/div[2]/div/table/tbody/tr[7]/td[2]', doc, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
                    const day30Apply = day30ApplyEl ? day30ApplyEl.textContent.trim() : '';

                    const riskLevelEl = doc.evaluate('/html/body/div[2]/div/table/tbody/tr[8]/td[2]', doc, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
                    const riskLevel = riskLevelEl ? riskLevelEl.textContent.trim() : '';

                    if (newRentDisplay && newRent) {
                        newRentDisplay.textContent = newRent;
                        newRentDisplay.classList.remove('re-value-success', 're-value-warning', 're-value-danger');
                        if (newRent === '无共租风险') {
                        } else {
                            newRentDisplay.classList.add('re-value-danger');
                        }
                    }

                    if (todayApplyDisplay && todayApply) {
                        todayApplyDisplay.textContent = todayApply;
                    }

                    if (day7ApplyDisplay && day7Apply) {
                        day7ApplyDisplay.textContent = day7Apply;
                    }

                    if (day30ApplyDisplay && day30Apply) {
                        day30ApplyDisplay.textContent = day30Apply;
                    }

                    if (riskLevelDisplay && riskLevel) {
                        riskLevelDisplay.textContent = riskLevel;
                        riskLevelDisplay.classList.remove('re-value-success', 're-value-warning', 're-value-danger');
                        if (riskLevel.includes('低') || riskLevel.includes('正常')) {
                            riskLevelDisplay.classList.add('re-value-success');
                        } else if (riskLevel.includes('中')) {
                            riskLevelDisplay.classList.add('re-value-warning');
                        } else if (riskLevel.includes('高')) {
                            riskLevelDisplay.classList.add('re-value-danger');
                        }
                    }
                    appStoreRiskOrderNo = orderNo;
                    appStoreRiskText = riskLevel;
                    refreshAppStoreRestriction();

                } catch (e) {
                }
                checkAllCompleted();
            },
            onerror: function(error) {
                checkAllCompleted();
            }
        });

        GM_xmlhttpRequest({
            method: 'GET',
            url: v4RiskUrl,
            onload: function(response) {
                if (!isCurrentRequest()) return;
                try {
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(response.responseText, 'text/html');

                    const v4RiskEl = doc.evaluate('/html/body/div[2]/div/form/table/tbody/tr[2]/td[2]/span[1]/text()', doc, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
                    const v4Risk = v4RiskEl ? v4RiskEl.textContent.trim() : '';

                    if (v4RiskDisplay && v4Risk) {
                        v4RiskDisplay.textContent = v4Risk;
                        v4RiskDisplay.classList.remove('re-value-success', 're-value-warning', 're-value-danger');
                        if (v4Risk.includes('低') || v4Risk.includes('正常')) {
                            v4RiskDisplay.classList.add('re-value-success');
                        } else if (v4Risk.includes('中')) {
                            v4RiskDisplay.classList.add('re-value-warning');
                        } else if (v4Risk.includes('高')) {
                            v4RiskDisplay.classList.add('re-value-danger');
                        }
                        // V4风控值刷新后重判无锁条件
                        if (typeof revalidateNoLock === 'function') revalidateNoLock();
                        updatePriceSuggestToggleState();
                    }

                } catch (e) {
                }
                checkAllCompleted();
            },
            onerror: function(error) {
                checkAllCompleted();
            }
        });

        GM_xmlhttpRequest({
            method: 'GET',
            url: legalUrl,
            onload: function(response) {
                if (!isCurrentRequest()) return;
                try {
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(response.responseText, 'text/html');

                    const legalStatusEl = doc.evaluate('/html/body/div[2]/table[1]/tbody/tr/td[4]', doc, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
                    const legalStatus = legalStatusEl ? legalStatusEl.textContent.trim() : '';

                    if (legalStatusDisplay && legalStatus) {
                        legalStatusDisplay.textContent = legalStatus;
                        legalStatusDisplay.classList.remove('re-value-success', 're-value-warning', 're-value-danger', 're-value-info');
                        if (legalStatus === '没有司法风险人员') {
                        } else {
                            legalStatusDisplay.classList.add('re-value-danger');
                        }

                        legalStatusDisplay.onclick = function() {
                            const orderNo = getPanelOrderNo();
                            if (orderNo) {
                                const legalDetailUrl = CONFIG.API.BASE_URL + CONFIG.API.ENDPOINTS.legalStatus + '?out_order_no=' + orderNo;
                                openIframeModal(legalDetailUrl, '法律状态详情');
                            }
                        };
                    }

                } catch (e) {
                }
                checkAllCompleted();
            },
            onerror: function(error) {
                checkAllCompleted();
            }
        });
    }

    // 自动查询联系人：轮询等待手机号加载完成（有效11位号码）再触发查询，最长等15秒
    // 避免链接页数据未返回时拿"【无参数】"占位或旧单号码误查、误弹"未获取到使用时长"警告
    function scheduleAutoContactQuery() {
        let waited = 0;
        const timer = setInterval(() => {
            waited += 400;
            const contactQueryBtn = document.getElementById('re-contact-query');
            const phoneDuration = document.getElementById('re-phone-duration');
            const contactPhoneEl = document.getElementById('re-contact-phone');
            const phone = contactPhoneEl ? contactPhoneEl.textContent.trim() : '';
            if (/^1\d{10}$/.test(phone)) {
                if (contactQueryBtn && phoneDuration && phoneDuration.dataset.state === 'idle') {
                    contactQueryBtn.click();
                }
                clearInterval(timer);
                return;
            }
            if (waited >= 15000) clearInterval(timer);
        }, 400);
    }

    function fetchLinkedPageData() {
        // 重置联系人区：清掉上一单残留的手机号/使用时长，避免自动查询误用旧值
        const contactPhoneReset = document.getElementById('re-contact-phone');
        if (contactPhoneReset) {
            contactPhoneReset.textContent = '【无参数】';
            contactPhoneReset.classList.remove('re-phone-alert');
        }
        const phoneDurationReset = document.getElementById('re-phone-duration');
        if (phoneDurationReset) {
            phoneDurationReset.textContent = '【待查询】';
            phoneDurationReset.dataset.state = 'idle';
        }

        try {
            // 新版列表操作区第一个链接已不是审核页（变成「通过」），改为直接定位「去审核」链接
            const orderRow = typeof getCurrentOrderRow === 'function' ? getCurrentOrderRow() : null;
            const auditLinkEl = orderRow ? orderRow.querySelector('a[href*="/order-audit/index"]') : null;
            const rawHref = auditLinkEl ? auditLinkEl.getAttribute('href') : '';
            const href = rawHref ? new URL(rawHref, window.location.origin).href : '';

            if (!href) {
                return;
            }

            if (typeof GM_xmlhttpRequest === 'undefined') {
                return;
            }

            GM_xmlhttpRequest({
                method: 'GET',
                url: href,
                onload: function(response) {
                    try {
                        const parser = new DOMParser();
                        const doc = parser.parseFromString(response.responseText, 'text/html');

                        // 通过匹配表头字段获取手机成本和指导价
                        let phoneCost = '';
                        let guidePrice = '';
                        let feeTable = null;
                        const feeH3s = doc.querySelectorAll('h3, .cell-block-title, .panel-title, .box-title');
                        for (let i = 0; i < feeH3s.length; i++) {
                            if (feeH3s[i].textContent.includes('费用信息')) {
                                let candidate = feeH3s[i].nextElementSibling;
                                while (candidate && candidate.tagName !== 'TABLE') {
                                    const nestedTable = candidate.querySelector ? candidate.querySelector('table') : null;
                                    if (nestedTable) {
                                        candidate = nestedTable;
                                        break;
                                    }
                                    candidate = candidate.nextElementSibling;
                                }
                                if (candidate) {
                                    feeTable = candidate;
                                    break;
                                }
                            }
                        }

                        // 新版审核页费用表可能没有「费用信息」标题，按表头兜底查找
                        if (!feeTable) {
                            const tables = doc.querySelectorAll('table');
                            for (const table of tables) {
                                const headerTexts = Array.from(table.querySelectorAll('thead tr th'))
                                    .map(th => th.textContent.trim());
                                if (headerTexts.includes('商品售价') || headerTexts.includes('指导价')) {
                                    feeTable = table;
                                    break;
                                }
                            }
                        }

                        // 优先使用新版页面上稳定的价格元素 ID
                        const directGoodsPriceEl = doc.getElementById('goods-price-value') || doc.getElementById('fee-goods-price-value');
                        const directGuidePriceEl = doc.getElementById('guidance-price-value') || doc.getElementById('fee-guidance-price-value');
                        if (directGoodsPriceEl) {
                            phoneCost = directGoodsPriceEl.textContent.trim();
                        }
                        if (directGuidePriceEl) {
                            guidePrice = directGuidePriceEl.textContent.trim();
                        }

                        if (feeTable) {
                            const headers = feeTable.querySelectorAll('thead tr th');
                            const headerTexts = Array.from(headers).map(th => th.textContent.trim());
                            const phoneCostIdx = headerTexts.findIndex(t => t === '商品售价' || t === '商品成本');
                            const guidePriceIdx = headerTexts.findIndex(t => t === '指导价' || t === '指导价格');
                            const tbodyRow = feeTable.querySelector('tbody tr');
                            if (tbodyRow) {
                                const tds = tbodyRow.querySelectorAll('td');
                                if (!phoneCost && phoneCostIdx >= 0 && tds[phoneCostIdx]) {
                                    phoneCost = tds[phoneCostIdx].textContent.trim();
                                }
                                if (!guidePrice && guidePriceIdx >= 0 && tds[guidePriceIdx]) {
                                    guidePrice = tds[guidePriceIdx].textContent.trim();
                                }
                            }
                        }

                        let contactName = '';
                        let contactRelation = '';
                        let contactPhone = '';
                        let memberOrderAmount = '';

                        const allH3 = doc.querySelectorAll('h3, .cell-block-title, .panel-title, .box-title');
                        for (let i = 0; i < allH3.length; i++) {
                            const h3Text = allH3[i].textContent.trim();
                            if (h3Text.includes('紧急联系人')) {
                                let nextTable = allH3[i].nextElementSibling;
                                while (nextTable && nextTable.tagName !== 'TABLE') {
                                    const nestedTable = nextTable.querySelector ? nextTable.querySelector('table') : null;
                                    if (nestedTable) {
                                        nextTable = nestedTable;
                                        break;
                                    }
                                    nextTable = nextTable.nextElementSibling;
                                }
                                if (nextTable) {
                                    const firstRow = nextTable.querySelector('tbody tr');
                                    if (firstRow) {
                                        const tds = firstRow.querySelectorAll('td');
                                        if (tds.length >= 3) {
                                            contactName = tds[0].textContent.trim();
                                            contactRelation = tds[1].textContent.trim();
                                            contactPhone = tds[2].textContent.trim();
                                        }
                                    }
                                }
                            }

                            if (h3Text.includes('客户信息')) {
                                let nextTable = allH3[i].nextElementSibling;
                                while (nextTable && nextTable.tagName !== 'TABLE') {
                                    const nestedTable = nextTable.querySelector ? nextTable.querySelector('table') : null;
                                    if (nestedTable) {
                                        nextTable = nestedTable;
                                        break;
                                    }
                                    nextTable = nextTable.nextElementSibling;
                                }
                                if (nextTable) {
                                    const ths = nextTable.querySelectorAll('thead tr th');
                                    let memberIndex = -1;
                                    ths.forEach((th, idx) => {
                                        if (th.textContent.trim() === '会员订单金额') {
                                            memberIndex = idx;
                                        }
                                    });
                                    if (memberIndex > -1) {
                                        const firstRow = nextTable.querySelector('tbody tr');
                                        if (firstRow) {
                                            const tds = firstRow.querySelectorAll('td');
                                            if (tds[memberIndex]) {
                                                memberOrderAmount = tds[memberIndex].textContent.trim();
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        const phoneCostInput = document.getElementById('re-phone-cost');
                        const guidePriceInput = document.getElementById('re-guide-price');
                        const phoneCostDiffContainer = document.getElementById('re-phone-cost-diff');

                        phoneCost = String(phoneCost || '').replace(/[^\d.]/g, '');
                        guidePrice = String(guidePrice || '').replace(/[^\d.]/g, '');
                        const phoneCostNum = parseFloat(phoneCost) || 0;
                        const guidePriceNum = parseFloat(guidePrice) || 0;

                        if (phoneCostInput && phoneCost) {
                            phoneCostInput.value = phoneCost;
                            updatePricePlaceholder();
                            // 手机成本填充后重判无锁条件
                            if (typeof revalidateNoLock === 'function') revalidateNoLock();
                        }

                        if (phoneCostDiffContainer) {
                            phoneCostDiffContainer.innerHTML = '';
                            if (phoneCostNum > guidePriceNum && guidePriceNum > 0) {
                                const diff = (phoneCostNum - guidePriceNum).toFixed(2);
                                const percent = ((diff / guidePriceNum) * 100).toFixed(1);
                                const diffSpan = document.createElement('span');
                                diffSpan.className = 're-price-diff re-price-diff-high';
                                diffSpan.textContent = '超' + diff + '(' + percent + '%)';
                                phoneCostDiffContainer.appendChild(diffSpan);

                                if (phoneCostNum > guidePriceNum + 500 || parseFloat(percent) > 10) {
                                    showTooltip('超指导价', window.innerWidth / 2, window.innerHeight / 2);
                                }
                            } else if (phoneCostNum < guidePriceNum && guidePriceNum > 0) {
                                const diff = (guidePriceNum - phoneCostNum).toFixed(2);
                                const percent = ((diff / guidePriceNum) * 100).toFixed(1);
                                const diffSpan = document.createElement('span');
                                diffSpan.className = 're-price-diff re-price-diff-low';
                                diffSpan.textContent = '低' + diff + '(' + percent + '%)';
                                phoneCostDiffContainer.appendChild(diffSpan);
                            }
                        }

                        if (guidePriceInput && guidePrice) {
                            guidePriceInput.value = '¥' + guidePrice;
                        }

                        const contactNameEl2 = document.getElementById('re-contact-name');
                        if (contactNameEl2) {
                            contactNameEl2.textContent = contactName || '张三';
                        }

                        const contactRelationEl2 = document.getElementById('re-contact-relation');
                        if (contactRelationEl2) {
                            contactRelationEl2.textContent = contactRelation || '本人';
                        }

                        const contactPhoneEl2 = document.getElementById('re-contact-phone');
                        if (contactPhoneEl2) {
                            contactPhoneEl2.textContent = contactPhone || '【无参数】';
                            contactPhoneEl2.classList.remove('re-phone-alert');
                        }

                        const memberAmountEl = document.getElementById('re-member-amount');
                        if (memberAmountEl) {
                            if (memberOrderAmount) {
                                memberAmountEl.textContent = '会员订单 ' + memberOrderAmount;
                                memberAmountEl.style.display = '';
                            } else {
                                memberAmountEl.style.display = 'none';
                            }
                        }

                    } catch (e) {
                    }
                },
                onerror: function(error) {
                }
            });
        } catch (e) {
        }
    }

    fetchOrderData();
    fetchPageData();
    fetchProductData();
    fetchLinkedPageData();

    const orderRefreshBtn = document.getElementById('re-order-refresh');
    if (orderRefreshBtn) {
        orderRefreshBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            refreshOrderRiskData();
        });
    }

    const previewBox = document.querySelector('.re-preview-box');
    if (previewBox) {
        previewBox.addEventListener('click', function(e) {
            e.stopPropagation();
            if (this.classList.contains('empty')) {
                return;
            }
            updatePreview();
            const previewContentEl = document.getElementById('re-preview-content');
            const previewContent = previewContentEl ? previewContentEl.textContent.trim() : '';

            if (!previewContent) {
                return;
            }

            navigator.clipboard.writeText(previewContent).then(() => {
                showSuccessToast('已复制到剪贴板');
            }).catch(() => {
                showTooltip('复制失败，请手动复制', window.innerWidth / 2, window.innerHeight / 2);
            });
        });
    }

    const shopRemarkValue = document.getElementById('re-shop-remark');
    if (shopRemarkValue) {
        shopRemarkValue.addEventListener('click', function() {
            if (this.classList.contains('re-remark-truncated')) {
                const fullText = this.getAttribute('data-full-text');
                if (fullText) {
                    showTooltip(fullText, window.innerWidth / 2, window.innerHeight / 2);
                }
            }
        });
    }

    const auditResultInput = document.getElementById('re-audit-result');
    const auditSuggestToggle = document.getElementById('re-audit-suggest-toggle');
    const expandPriceInput = document.getElementById('re-expand-result');
    const expandSuggestToggle = document.getElementById('re-expand-suggest-toggle');

    // 价格建议改为：只有点输入框右侧的小箭头才展开，聚焦/打字不自动弹
    let activeSuggestMenu = null;
    let activeSuggestInput = null;
    let activeSuggestToggle = null;

    function getPriceSuggestions() {
        // 价格建议保留「最低结果」「初审结果」；最低首付易误点填错审核价格，已移除
        const suggestions = [];
        const minPrice = getMinPrice();
        if (minPrice && minPrice > 0) {
            suggestions.push({ label: '最低结果', value: String(minPrice) });
        }
        const v4RiskEl = document.getElementById('re-v4-risk');
        if (v4RiskEl) {
            const text = v4RiskEl.textContent.trim();
            // 初审结果直接取新版 V4 风控的完整数字（保留小数），不做取整/截断。
            const priceMatch = text.match(/-?\d[\d,]*(?:\.\d+)?/);
            if (priceMatch) {
                suggestions.push({ label: '初审结果', value: priceMatch[0].replace(/,/g, '') });
            }
        }
        return suggestions;
    }

    function updatePriceSuggestToggleState() {
        const hasSuggestions = getPriceSuggestions().length > 0;
        [
            [document.getElementById('re-audit-result'), document.getElementById('re-audit-suggest-toggle')],
            [document.getElementById('re-expand-result'), document.getElementById('re-expand-suggest-toggle')]
        ].forEach(([input, toggle]) => {
            if (!input || !toggle) return;
            toggle.disabled = !hasSuggestions;
            toggle.title = hasSuggestions ? '展开价格建议' : '暂无价格建议';
            toggle.setAttribute('aria-disabled', hasSuggestions ? 'false' : 'true');
        });
    }

    function showPriceSuggest(inputEl, toggleEl) {
        hidePriceSuggest();
        const suggestions = getPriceSuggestions();
        if (suggestions.length === 0) {
            if (toggleEl) showTooltip('暂无价格建议', window.innerWidth / 2, window.innerHeight / 2);
            return;
        }

        const menu = document.createElement('div');
        menu.className = 're-price-suggest';
        menu.setAttribute('role', 'listbox');

        suggestions.forEach(s => {
            const item = document.createElement('div');
            item.className = 're-price-suggest-item';
            item.setAttribute('role', 'option');
            item.innerHTML = `<span>${s.value}</span><span class="re-price-suggest-label">${s.label}</span>`;
            item.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                inputEl.value = s.value;
                inputEl.focus();
                inputEl.dispatchEvent(new Event('input', { bubbles: true }));
                // 标记来源：V4 初审结果原样带入，失焦时不再触发取整确认。
                inputEl.dataset.priceSource = s.label === '初审结果' ? 'v4' : '';
                delete inputEl.dataset.roundDecision;
                hidePriceSuggest();
            });
            menu.appendChild(item);
        });

        // 挂到 body，避免被父容器裁切或盖住下一行；按输入框位置做上下翻转。
        document.body.appendChild(menu);
        menu.classList.add('re-suggest-visible');
        menu.style.visibility = 'hidden';

        const rect = inputEl.getBoundingClientRect();
        const padding = 8;
        const gap = 4;
        const width = Math.max(160, Math.min(rect.width, window.innerWidth - padding * 2));
        menu.style.width = width + 'px';
        const menuRect = menu.getBoundingClientRect();
        let left = Math.min(Math.max(rect.left, padding), window.innerWidth - width - padding);
        let top = rect.bottom + gap;
        if (top + menuRect.height > window.innerHeight - padding && rect.top - gap - menuRect.height >= padding) {
            top = rect.top - gap - menuRect.height;
        }
        top = Math.max(padding, Math.min(top, window.innerHeight - menuRect.height - padding));
        menu.style.left = left + 'px';
        menu.style.top = top + 'px';
        menu.style.visibility = '';

        activeSuggestMenu = menu;
        activeSuggestInput = inputEl;
        activeSuggestToggle = toggleEl || null;
        if (toggleEl) toggleEl.setAttribute('aria-expanded', 'true');
        inputEl.focus();
    }

    function hidePriceSuggest() {
        if (activeSuggestMenu) {
            activeSuggestMenu.remove();
            activeSuggestMenu = null;
        }
        if (activeSuggestToggle) {
            activeSuggestToggle.setAttribute('aria-expanded', 'false');
            activeSuggestToggle = null;
        }
        activeSuggestInput = null;
    }

    function togglePriceSuggest(inputEl, toggleEl) {
        if (activeSuggestMenu && activeSuggestInput === inputEl) {
            hidePriceSuggest();
        } else {
            showPriceSuggest(inputEl, toggleEl);
        }
    }

    if (auditResultInput && auditSuggestToggle) {
        auditSuggestToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            togglePriceSuggest(auditResultInput, auditSuggestToggle);
        });
    }

    if (expandPriceInput && expandSuggestToggle) {
        expandSuggestToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            togglePriceSuggest(expandPriceInput, expandSuggestToggle);
        });
    }

    [auditResultInput, expandPriceInput].forEach(input => {
        if (input) input.addEventListener('input', hidePriceSuggest);
    });

    document.addEventListener('pointerdown', function(e) {
        if (!activeSuggestMenu) return;
        if (activeSuggestMenu.contains(e.target)) return;
        if (activeSuggestToggle && activeSuggestToggle.contains(e.target)) return;
        hidePriceSuggest();
    }, true);

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && activeSuggestMenu) {
            hidePriceSuggest();
            if (activeSuggestInput) activeSuggestInput.focus();
        }
    });

    window.addEventListener('resize', hidePriceSuggest);
    window.addEventListener('scroll', hidePriceSuggest, true);

    function updatePricePlaceholder() {
        const auditResultInput = document.getElementById('re-audit-result');
        const expandResultInput = document.getElementById('re-expand-result');
        const phoneCostEl = document.getElementById('re-phone-cost');

        if (!phoneCostEl || cachedDiscount === null) {
            if (auditResultInput) auditResultInput.placeholder = '请输入';
            if (expandResultInput) expandResultInput.placeholder = noLockModeActive ? getNoLockPlaceholderText() : '请输入';
            updatePriceSuggestToggleState();
            return;
        }

        const cost = parseMoneyInput(phoneCostEl.value);
        if (cost === null || cost <= 0) {
            if (auditResultInput) auditResultInput.placeholder = '请输入';
            if (expandResultInput) expandResultInput.placeholder = noLockModeActive ? getNoLockPlaceholderText() : '请输入';
            updatePriceSuggestToggleState();
            return;
        }

        // 提示与价格建议、校验共用公式：所有机型都保留原始计算结果，不向上取整。
        const finalMinPrice = calculateMinPrice(cost);
        const placeholderText = '最低结果：¥' + finalMinPrice;

        if (auditResultInput) auditResultInput.placeholder = placeholderText;
        if (expandResultInput) expandResultInput.placeholder = noLockModeActive ? getNoLockPlaceholderText() : placeholderText;
        updatePriceSuggestToggleState();
    }

    // 最低结果口径：所有机型都按原始计算结果保留小数，不做整数进位；
    // 仅 round 到 6 位小数，消除 JS 浮点运算尾差（如 2340.0000000000005）。
    function calculateMinPrice(cost) {
        const offset = isHuaweiSeries() ? 139 : 50;
        return Math.round((cost * cachedDiscount + offset) * 1e6) / 1e6;
    }

    function getMinPrice() {
        const phoneCostEl = document.getElementById('re-phone-cost');

        if (!phoneCostEl || cachedDiscount === null) return null;

        const cost = parseMoneyInput(phoneCostEl.value);
        if (cost === null || cost <= 0 || isNaN(cachedDiscount)) return null;

        return calculateMinPrice(cost);
    }

    function validatePrice(input) {
        let inputValue = parseFloat(input.value.replace(/,/g, ''));
        if (isNaN(inputValue)) return true;

        const isNewChainLink = cachedNewChainLink !== null;

        // 华为报价允许小数，新链路校验也不将其进位到整数。
        if (isNewChainLink && !isHuaweiSeries()) {
            const hasDecimal = input.value.includes('.') || !Number.isInteger(inputValue);
            const fromV4Suggestion = input.dataset.priceSource === 'v4';
            const keepDecimal = input.dataset.roundDecision === 'keep';

            // 初审结果来自 V4 原文，必须原样保留，不进入取整流程。
            if (hasDecimal && !fromV4Suggestion && !keepDecimal) {
                const roundedValue = Math.ceil(inputValue);
                if (autoRoundEnabled) {
                    inputValue = roundedValue;
                    input.value = String(roundedValue);
                    input.dataset.roundDecision = 'rounded';
                } else {
                    const shouldRound = confirm(
                        '当前价格 ¥' + input.value + ' 含小数，是否取整为 ¥' + roundedValue + '？\n\n' +
                        '确定：取整\n取消：保留小数'
                    );
                    if (shouldRound) {
                        inputValue = roundedValue;
                        input.value = String(roundedValue);
                        input.dataset.roundDecision = 'rounded';
                    } else {
                        input.dataset.roundDecision = 'keep';
                    }
                }
            }
        }

        const minPrice = getMinPrice();
        if (minPrice === null) return true;

        if (inputValue < minPrice) {
            if (isNewChainLink) {
                alert('最低售价为：¥' + minPrice + '，请重新输入！');
                input.value = '';
                delete input.dataset.priceSource;
                delete input.dataset.roundDecision;
                input.focus();
                return false;
            } else {
                const confirmed = confirm('最低售价为：¥' + minPrice + '，您确定要填入此价格吗？');
                if (!confirmed) {
                    input.value = '';
                    delete input.dataset.priceSource;
                    delete input.dataset.roundDecision;
                    input.focus();
                    return false;
                }
            }
        }
        return true;
    }

    if (auditResultInput) {
        auditResultInput.addEventListener('blur', function() {
            if (this.value.trim()) {
                validatePrice(this);
            }
        });
    }

    const expandResultInput = document.getElementById('re-expand-result');
    if (expandResultInput) {
        expandResultInput.addEventListener('blur', function() {
            if (this.value.trim()) {
                validatePrice(this);
            }
        });
    }

    // 用户手动改动价格后，清除“V4 原文/已确认保留小数”标记，下次失焦重新判断。
    [auditResultInput, expandResultInput].forEach(input => {
        if (!input) return;
        input.addEventListener('input', function() {
            delete this.dataset.priceSource;
            delete this.dataset.roundDecision;
        });
    });

    const oldDeviceSwitch = document.getElementById('re-old-device');
    const oldDeviceContent = oldDeviceSwitch?.closest('.re-form-inline')?.querySelector('.re-switch-content');
    const oldDeviceSelect = oldDeviceSwitch?.closest('.re-form-inline')?.querySelector('.re-old-device-select');
    if (oldDeviceSwitch && oldDeviceContent && oldDeviceSelect) {
        oldDeviceSwitch.addEventListener('change', function() {
            if (this.checked) {
                oldDeviceContent.classList.add('re-visible');
                oldDeviceSelect.style.display = 'none';
            } else {
                oldDeviceContent.classList.remove('re-visible');
                oldDeviceSelect.style.display = 'block';
            }
        });
    }

    const workOptionSwitch = document.getElementById('re-work-option');
    const workOptionContent = workOptionSwitch?.closest('.re-form-inline')?.querySelector('.re-switch-content');
    if (workOptionSwitch && workOptionContent) {
        if (workOptionSwitch.checked) {
            workOptionContent.classList.add('re-visible');
        }
        workOptionSwitch.addEventListener('change', function() {
            if (this.checked) {
                workOptionContent.classList.add('re-visible');
            } else {
                workOptionContent.classList.remove('re-visible');
            }
        });
    }

    const rentExpandSwitch = document.getElementById('re-rent-expand');
    const rentExpandSelect = rentExpandSwitch?.closest('.re-data-form-inline')?.querySelector('.re-rent-expand-select');
    const expandResultRow = rentExpandSwitch?.closest('.re-data-form')?.querySelector('.re-expand-result-row');

    function openIframeModal(url, title) {
        let iframeModal = document.getElementById('re-generic-iframe-modal');
        if (!iframeModal) {
            iframeModal = document.createElement('div');
            iframeModal.id = 're-generic-iframe-modal';
            iframeModal.className = 're-iframe-modal';
            iframeModal.innerHTML = `
                <div class="re-iframe-modal-content">
                    <div class="re-iframe-modal-header">
                        <span class="re-iframe-modal-title">详情</span>
                        <button class="re-iframe-modal-close">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>
                    <div class="re-iframe-modal-body">
                        <iframe id="re-generic-iframe" frameborder="0"></iframe>
                    </div>
                </div>
            `;
            document.body.appendChild(iframeModal);

            iframeModal.querySelector('.re-iframe-modal-close').addEventListener('click', function() {
                iframeModal.classList.remove('show');
            });

            iframeModal.addEventListener('click', function(e) {
                if (e.target === iframeModal) {
                    iframeModal.classList.remove('show');
                }
            });
        }

        const titleEl = iframeModal.querySelector('.re-iframe-modal-title');
        if (titleEl && title) {
            titleEl.textContent = title;
        }

        const iframe = document.getElementById('re-generic-iframe');
        if (iframe && url) {
            iframe.src = url;
        }
        iframeModal.classList.add('show');
    }

    function showTooltip(message, x, y) {
        let tooltip = document.getElementById('re-expand-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.id = 're-expand-tooltip';
            tooltip.className = 're-tooltip';
            document.body.appendChild(tooltip);
        }
        tooltip.textContent = message;
        tooltip.style.left = x + 'px';
        tooltip.style.top = (y + 20) + 'px';
        tooltip.classList.add('re-tooltip-visible');
        setTimeout(() => {
            tooltip.classList.remove('re-tooltip-visible');
        }, CONFIG.TIME.toastDuration);
    }

    if (rentExpandSwitch && rentExpandSelect && expandResultRow) {
        rentExpandSwitch.addEventListener('change', function(e) {
            // 同时拦截脚本恢复状态触发的 change，避免华为订单重新开启拓展。
            if (isHuaweiSeries()) this.checked = false;
            if (this.checked) {
                rentExpandSelect.classList.add('re-visible');
                expandResultRow.classList.add('re-visible');
                // 默认写入并选中拓展类型
                const defaultExpandType = '方案二：';
                if (!Array.from(rentExpandSelect.options).some(o => o.value === defaultExpandType)) {
                    const opt = document.createElement('option');
                    opt.textContent = defaultExpandType;
                    rentExpandSelect.appendChild(opt);
                }
                rentExpandSelect.value = defaultExpandType;
                rentExpandSelect.dispatchEvent(new Event('change'));
            } else {
                rentExpandSelect.classList.remove('re-visible');
                expandResultRow.classList.remove('re-visible');
            }
        });
    }

    const auditResultInput2 = document.getElementById('re-audit-result');
    const productInfoValue = document.getElementById('re-product-info');
    const minDownPaymentValue2 = document.getElementById('re-min-down-payment');
    if (auditResultInput2 && productInfoValue && minDownPaymentValue2) {
        auditResultInput2.addEventListener('focus', function() {
            productInfoValue.classList.add('re-highlight');
            minDownPaymentValue2.classList.add('re-highlight');
            setTimeout(() => {
                productInfoValue.classList.remove('re-highlight');
                minDownPaymentValue2.classList.remove('re-highlight');
            }, CONFIG.TIME.processCompleteDelay);
        });
    }

    const orderResultSelect = document.getElementById('re-order-result');
    const expandTypeSelect = document.getElementById('re-expand-type');
    const expandOrderResultSelect = document.getElementById('re-expand-order-result');
    const specialRemarkInput = document.getElementById('re-special-remark');
    const previewMain = document.getElementById('re-preview-main');
    const previewExpand = document.getElementById('re-preview-expand');
    const previewRemark = document.getElementById('re-preview-remark');

    function updatePreview() {
        syncAppStoreRestriction();
        const auditText = auditResultInput2?.value || '';
        const orderResult = orderResultSelect?.value || '';
        const expandChecked = rentExpandSwitch?.checked || false;
        const expandType = expandTypeSelect?.value || '';
        const expandResult = expandResultInput?.value || '';
        const expandOrderResult = expandOrderResultSelect?.value || '';
        const specialRemark = specialRemarkInput?.value || '';

        const previewContentEl = document.getElementById('re-preview-content');
        const previewContent = previewContentEl ? previewContentEl.textContent.trim() : '';
        const staffRemarkBtn = document.getElementById('re-btn-staff-remark');
        const previewBox = document.querySelector('.re-preview-box');

        if (staffRemarkBtn) {
            if (!previewContent || previewContent === '请先填 审核价格' || previewContent === '请先填 正常上锁' || previewContent === '请先填 无锁结果' || previewContent === '订单取消') {
                staffRemarkBtn.classList.add('disabled');
                staffRemarkBtn.setAttribute('disabled', 'true');
            } else {
                staffRemarkBtn.classList.remove('disabled');
                staffRemarkBtn.removeAttribute('disabled');
            }
        }

        const noLockQualified = isNoLockQualified();

        if (previewMain) {
            if (orderResult === '取消') {
                if (cachedName) {
                    previewMain.textContent = cachedName + '：订单取消';
                } else {
                    previewMain.textContent = '订单取消';
                }
            } else if (noLockQualified) {
                // 达标态：正常上锁行已隐藏，只剩无锁结果段（客户姓名 | 无锁结果：价格，结果）
                if (!expandResult) {
                    previewMain.innerHTML = '<span class="re-preview-placeholder">请先填 无锁结果</span>';
                } else {
                    previewMain.textContent = cachedName || '';
                }
            } else if (auditText.trim() === '') {
                previewMain.innerHTML = '<span class="re-preview-placeholder">请先填 ' + getLockLabel() + '</span>';
            } else if (noLockModeActive) {
                // 无锁模式话术：客户姓名 | 上锁方式（正常上锁）：价格，审核结果
                let previewText = (cachedName ? cachedName : '') + ' | ' + getLockLabel() + '：' + auditText + '，' + orderResult;
                previewMain.textContent = previewText;
            } else {
                let previewText = '';
                const mainLabel = '方案一：';
                if (cachedName) {
                    previewText = cachedName + '：' + mainLabel + auditText + ' ' + orderResult;
                } else {
                    previewText = mainLabel + auditText + ' ' + orderResult;
                }
                previewMain.textContent = previewText;
            }
        }

        if (previewExpand) {
            if (noLockModeActive) {
                // 无锁模式：无锁结果段始终可输出（不达标时与正常上锁段并存）
                if (expandResult) {
                    previewExpand.textContent = ' | 无锁结果：' + expandResult + '，' + expandOrderResult;
                    previewExpand.style.display = 'inline';
                } else {
                    previewExpand.textContent = '';
                    previewExpand.style.display = 'none';
                }
            } else if (expandChecked && expandResult) {
                const typeText = expandType ? expandType.replace(/：$/, '') + '：' : '';
                previewExpand.textContent = ' | ' + typeText + expandResult + ' ' + expandOrderResult;
                previewExpand.style.display = 'inline';
            } else {
                previewExpand.textContent = '';
                previewExpand.style.display = 'none';
            }
        }

        if (previewRemark) {
            if (specialRemark.trim()) {
                previewRemark.textContent = ' | ' + specialRemark;
                previewRemark.style.display = 'inline';
            } else {
                previewRemark.textContent = '';
                previewRemark.style.display = 'none';
            }
        }

        const finalContent = previewContentEl ? previewContentEl.textContent.trim() : '';
        if (previewBox) {
            if (!finalContent || finalContent === '请先填 审核价格' || finalContent === '请先填 正常上锁' || finalContent === '请先填 无锁结果') {
                previewBox.classList.add('empty');
            } else {
                previewBox.classList.remove('empty');
            }
        }
    }

    if (auditResultInput2) {
        auditResultInput2.addEventListener('input', updatePreview);
    }
    if (orderResultSelect) {
        orderResultSelect.addEventListener('change', function() {
            updatePreview();
            const auditPriceInput = document.getElementById('re-audit-result');
            if (this.value === '取消') {
                if (auditPriceInput) {
                    auditPriceInput.value = '';
                    auditPriceInput.disabled = true;
                    auditPriceInput.style.background = '#f3f4f6';
                    auditPriceInput.style.cursor = 'not-allowed';
                }
            } else {
                if (auditPriceInput) {
                    auditPriceInput.disabled = false;
                    auditPriceInput.style.background = '';
                    auditPriceInput.style.cursor = '';
                }
            }
        });
    }
    if (rentExpandSwitch) {
        rentExpandSwitch.addEventListener('change', updatePreview);
        // 拓展打开/关闭决定方案二是否存在，直接影响单限与不限的判定
        rentExpandSwitch.addEventListener('change', syncAppStoreRestriction);
    }
    if (expandResultInput) {
        expandResultInput.addEventListener('input', updatePreview);
    }
    if (specialRemarkInput) {
        specialRemarkInput.addEventListener('input', updatePreview);
        // 失焦时把整段重新包回【】，避免用户手动输入把括号打散
        specialRemarkInput.addEventListener('blur', function() {
            const next = wrapSpecialRemark(unwrapSpecialRemark(this.value));
            if (this.value !== next) this.value = next;
            updatePreview();
        });
    }
    if (expandTypeSelect) {
        expandTypeSelect.addEventListener('change', syncAppStoreRestriction);
        expandTypeSelect.addEventListener('change', updatePreview);
    }
    if (expandOrderResultSelect) {
        expandOrderResultSelect.addEventListener('change', updatePreview);
    }
    updatePreview();

    const riskPreviewText = document.getElementById('re-risk-preview-text');

    const cachedElements = {
        oldDevice: null,
        oldDeviceSelect: null,
        oldDeviceAmount: null,
        workOption: null,
        workContent: null,
        workAmount: null,
        workSalaryType: null,
        otherRemark: null,
        auditResult: null,
        orderResult: null,
        rentExpand: null,
        expandType: null,
        expandResult: null,
        expandOrderResult: null,
        specialRemark: null,
        reduction: null,
        phoneCost: null,
        v4Risk: null
    };

    function getCachedElement(key, selector) {
        if (!cachedElements[key]) {
            cachedElements[key] = document.querySelector(selector);
        }
        return cachedElements[key];
    }

    function updateRiskPreview() {
        syncAppStoreRestriction();
        const parts = [];

        // 分组明细（V6.7.0 风控预览 Lightbox 浮窗渲染用）：0=基础情况 1=流水信息 2=方案备注 3=其他
        const detailGroups = [
            { title: '基础情况', items: [] },
            { title: '流水信息', items: [] },
            { title: '方案备注', items: [] },
            { title: '其他', items: [] }
        ];
        // 双写：全文串（复制/历史/客服备注，顺序保持不变）+ 分组明细（浮窗展示）
        function addPart(groupIdx, text) {
            if (!text) return;
            parts.push(text);
            detailGroups[groupIdx].items.push(text);
        }

        const oldDeviceChecked = getCachedElement('oldDevice', '#re-old-device')?.checked || false;
        const oldDeviceSelect = getCachedElement('oldDeviceSelect', '.re-old-device-select')?.value || '';
        const oldDeviceAmount = getCachedElement('oldDeviceAmount', '#re-old-device-amount')?.value || '';
        if (oldDeviceChecked) {
            if (oldDeviceAmount) addPart(0, '旧机置换：' + oldDeviceAmount);
        } else {
            if (oldDeviceSelect) addPart(0, '旧机选项：' + oldDeviceSelect);
        }

        const workOptionChecked = getCachedElement('workOption', '#re-work-option')?.checked || false;
        const workContent = getCachedElement('workContent', '#re-work-content')?.value || '';
        const workAmount = getCachedElement('workAmount', '#re-work-amount')?.value || '';
        const workSalaryType = getCachedElement('workSalaryType', '#re-salary-type')?.value || '';
        const workProofValues = getMultiSelectValues('re-work-proof');
        if (workOptionChecked) {
            let workText = '工作内容：';
            if (workContent) workText += workContent;
            if (workSalaryType && workAmount) workText += '，' + workSalaryType + workAmount;
            if (workProofValues.length > 0) {
                workText += '，' + workProofValues.join('、');
            } else {
                workText += (workText === '工作内容：' ? '' : '，') + '无任何工作材料证明此工作';
            }
            addPart(0, workText);
        } else {
            addPart(0, '无任何工作记录');
        }

        const flowFields = [
            ['re-wechat-flow', '微信流水'],
            ['re-alipay-flow', '支宝流水'],
            ['re-zhima-credit', '芝麻信用'],
            ['re-huabei-status', '花呗情况'],
            ['re-alipay-assets', '支宝资产'],
            ['re-wechat-fenfu', '微信分付'],
            ['re-douyin-pay', '抖音月付'],
            ['re-meituan-pay', '美团月付'],
            ['re-wechat-credit-score', '支付分'],
            ['re-wechat-balance', '微信余额']
        ];
        flowFields.forEach(function(field) {
            const v = (document.getElementById(field[0])?.value || '').trim();
            if (v) addPart(1, field[1] + '：' + v);
        });

        const shareRent = document.getElementById('re-share-rent')?.value?.trim() || '';
        if (shareRent) addPart(0, '共租情况：' + shareRent);

        const otherRemark = getCachedElement('otherRemark', '.re-other-remark-input')?.value || '';
        if (otherRemark) addPart(3, '其他备注：' + otherRemark);

        const auditPrice = getCachedElement('auditResult', '#re-audit-result')?.value || '';
        const auditResult = getCachedElement('orderResult', '#re-order-result')?.value || '';
        const noLockQualified = isNoLockQualified();
        if (auditPrice && !noLockQualified) {
            if (noLockModeActive) {
                // 无锁内上锁方式恒为正常上锁
                addPart(2, getLockLabel() + '：' + auditPrice + '，' + auditResult);
            } else {
                addPart(2, '方案一：' + auditPrice + ' ' + auditResult);
            }
        }

        const expandPriceVal = getCachedElement('expandResult', '#re-expand-result')?.value || '';
        if (noLockModeActive) {
            // 无锁模式：无锁结果段不依赖拓展开关（不达标时与正常上锁段并存）
            const expandResult = getCachedElement('expandOrderResult', '#re-expand-order-result')?.value || '';
            if (expandPriceVal) addPart(2, '无锁结果：' + expandPriceVal + '，' + expandResult);
        } else {
            const expandChecked = getCachedElement('rentExpand', '#re-rent-expand')?.checked || false;
            if (expandChecked) {
                const expandType = getCachedElement('expandType', '#re-expand-type')?.value || '';
                const expandResult = getCachedElement('expandOrderResult', '#re-expand-order-result')?.value || '';
                if (expandType && expandPriceVal) {
                    addPart(2, expandType.replace(/：$/, '') + '：' + expandPriceVal + ' ' + expandResult);
                }
            }
        }

        const specialRemark = getCachedElement('specialRemark', '#re-special-remark')?.value || '';
        if (specialRemark) addPart(3, '客服备注：' + specialRemark);

        let reductionText = '';
        const reductionEl = getCachedElement('reduction', '#re-risk-reduction');
        if (reductionEl) {
            const phoneCostText = getCachedElement('phoneCost', '#re-phone-cost')?.value || '';
            const phoneCost = parseFloat(phoneCostText.replace(/[¥,]/g, '')) || 0;
            // 达标态下价格取无锁结果
            const auditPrice = parseFloat(noLockQualified ? expandPriceVal : getCachedElement('auditResult', '#re-audit-result')?.value) || 0;
            const v4RiskText = getCachedElement('v4Risk', '#re-v4-risk')?.textContent || '';
            const v4Risk = parseFloat(v4RiskText) || 0;

            if (phoneCost > 0 && auditPrice > 0 && v4Risk > 0) {
                const ratio1 = auditPrice / phoneCost;
                const ratio2 = v4Risk / phoneCost;
                const reductionPercent = ((ratio1 - ratio2) * 100).toFixed(1);

                reductionEl.className = 're-risk-reduction';
                if (parseFloat(reductionPercent) < 0) {
                    reductionText = '降低' + Math.abs(reductionPercent) + '%';
                    reductionEl.classList.add('decrease');
                    reductionEl.textContent = reductionText;
                } else {
                    reductionText = '提高' + reductionPercent + '%';
                    reductionEl.classList.add('increase');
                    reductionEl.textContent = reductionText;
                }
            } else {
                reductionEl.textContent = '--';
                reductionEl.className = 're-risk-reduction';
            }
        }

        // 拓展降低幅度：拓展开启且填了拓展价格时，按拓展价格额外算一条（无锁达标态主行已用无锁结果，不再重复）
        let expandReductionText = '';
        const expandPriceNum = parseFloat(expandPriceVal) || 0;
        const expandActive = !noLockModeActive && (getCachedElement('rentExpand', '#re-rent-expand')?.checked || false);
        if (expandActive && expandPriceNum > 0) {
            const phoneCostText2 = getCachedElement('phoneCost', '#re-phone-cost')?.value || '';
            const phoneCost2 = parseFloat(phoneCostText2.replace(/[¥,]/g, '')) || 0;
            const v4Risk2 = parseFloat(getCachedElement('v4Risk', '#re-v4-risk')?.textContent || '') || 0;
            if (phoneCost2 > 0 && v4Risk2 > 0) {
                const expandPercent = ((expandPriceNum - v4Risk2) / phoneCost2 * 100).toFixed(1);
                if (parseFloat(expandPercent) < 0) {
                    expandReductionText = '拓展降低：降低' + Math.abs(expandPercent) + '%';
                } else {
                    expandReductionText = '拓展降低：提高' + expandPercent + '%';
                }
                // 追加到降低幅度模块内展示（沿用配色规则）
                if (reductionEl) {
                    const currentReduction = reductionEl.textContent.trim();
                    reductionEl.textContent = (!currentReduction || currentReduction === '--')
                        ? expandReductionText
                        : currentReduction + '\n' + expandReductionText;
                }
            }
        }

        if (reductionEl) {
            let reductionContent = '【降低幅度：' + (reductionText || '--');
            if (expandReductionText) {
                reductionContent += '；\n' + expandReductionText;
            }
            reductionContent += '】';
            reductionEl.textContent = reductionContent;
        }

        const handleMethod = getCachedElement('handleMethod', '#re-handle-method')?.value || '';
        if (handleMethod) addPart(2, '办理方式：' + handleMethod);

        // 分组明细交给 Lightbox 浮窗渲染（声明在风控预览详情组件内）
        lastRiskPreviewGroups = detailGroups;

        if (riskPreviewText) {
            if (parts.length > 0) {
                const fullText = parts.join('；');
                riskPreviewText.textContent = fullText;
                riskPreviewText.setAttribute('data-full-text', fullText);
                riskPreviewText.classList.remove('has-more', 'clickable');

                const lineHeight = parseFloat(getComputedStyle(riskPreviewText).lineHeight);
                const maxHeight = lineHeight * 3;

                requestAnimationFrame(() => {
                    if (riskPreviewText.scrollHeight > maxHeight + 2) {
                        riskPreviewText.classList.add('has-more', 'clickable');
                    }
                });
            } else {
                riskPreviewText.textContent = '暂无数据';
                riskPreviewText.removeAttribute('data-full-text');
                riskPreviewText.classList.remove('has-more', 'clickable');
            }
        }

        const riskRemarkBtn = document.getElementById('re-btn-risk-remark');
        if (riskRemarkBtn) {
            if (parts.length === 0) {
                riskRemarkBtn.classList.add('disabled');
                riskRemarkBtn.setAttribute('disabled', 'true');
            } else {
                riskRemarkBtn.classList.remove('disabled');
                riskRemarkBtn.removeAttribute('disabled');
            }
        }
    }

    // 点击风控预览 → 展开 Lightbox 分组详情浮窗（V6.7.0）；
    // 框选识别（同历史行逻辑）：按下拖动过或有文本选区时不当作点击，方便框选复制预览文本
    let riskPrevDownX = 0, riskPrevDownY = 0, riskPrevDragging = false;
    riskPreviewText?.addEventListener('mousedown', function(e) {
        riskPrevDownX = e.clientX; riskPrevDownY = e.clientY; riskPrevDragging = false;
    });
    riskPreviewText?.addEventListener('mousemove', function(e) {
        if (e.buttons && Math.hypot(e.clientX - riskPrevDownX, e.clientY - riskPrevDownY) > 4) riskPrevDragging = true;
    });
    riskPreviewText?.addEventListener('click', function() {
        if (riskPrevDragging) return;
        if (window.getSelection && String(window.getSelection())) return;
        if (!this.getAttribute('data-full-text')) return; // 空态不响应
        openRiskDetailCard(this);
    });

    const riskCopyBtn = document.getElementById('re-risk-copy-btn');
    if (riskCopyBtn) {
        riskCopyBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            const content = riskPreviewText ? riskPreviewText.getAttribute('data-full-text') || riskPreviewText.textContent.trim() : '';
            if (!content || content === '暂无数据') {
                showTooltip('风控预览内容为空', window.innerWidth / 2, window.innerHeight / 2);
                return;
            }
            navigator.clipboard.writeText(content).then(() => {
                showSuccessToast('风控预览已复制');
            }).catch(() => {
                showTooltip('复制失败，请手动复制', window.innerWidth / 2, window.innerHeight / 2);
            });
        });
    }

    const allInputs = panel.querySelectorAll('input, select');
    allInputs.forEach(el => {
        if (el.tagName === 'SELECT') {
            el.addEventListener('change', updateRiskPreview);
        } else if (el.type === 'checkbox') {
            el.addEventListener('change', updateRiskPreview);
        } else {
            el.addEventListener('input', updateRiskPreview);
        }
    });
    updateRiskPreview();
    appStorePreviewReady = true;

    const contactQueryBtn = document.getElementById('re-contact-query');
    const contactEditBtn = document.getElementById('re-contact-edit');
    const phoneDuration = document.getElementById('re-phone-duration');

    if (contactQueryBtn && phoneDuration) {
        contactQueryBtn.addEventListener('click', function() {
            const contactPhoneEl = document.getElementById('re-contact-phone');
            const phone = contactPhoneEl ? contactPhoneEl.textContent.trim() : '';

            if (!phone) {
                showTooltip('手机号为空', window.innerWidth / 2, window.innerHeight / 2);
                return;
            }

            contactQueryBtn.disabled = true;
            contactQueryBtn.textContent = '查询中...';
            phoneDuration.textContent = '【查询中…】';
            phoneDuration.dataset.state = 'loading';

            const queryUrl = CONFIG.API.BASE_URL + CONFIG.API.ENDPOINTS.mobileUseTime + `?mobile=${encodeURIComponent(phone)}`;

            if (typeof GM_xmlhttpRequest === 'undefined') {
                contactQueryBtn.disabled = false;
                contactQueryBtn.textContent = '查询';
                phoneDuration.textContent = '【待查询】';
                phoneDuration.dataset.state = 'idle';
                return;
            }

            GM_xmlhttpRequest({
                method: 'GET',
                url: queryUrl,
                onload: function(response) {
                    contactQueryBtn.disabled = false;
                    contactQueryBtn.textContent = '查询';

                    try {
                        const parser = new DOMParser();
                        const doc = parser.parseFromString(response.responseText, 'text/html');

                        const durationEl = doc.evaluate('/html/body/div[2]/div/table/tbody/tr[2]/td', doc, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
                        const duration = durationEl ? durationEl.textContent.trim() : '';

                        if (duration) {
                            phoneDuration.textContent = '【' + duration + '】';
                            phoneDuration.dataset.state = 'done';
                            contactPhoneEl.classList.remove('re-phone-alert');
                            showSuccessToast('查询成功');
                        } else {
                            phoneDuration.textContent = '【未查到】';
                            phoneDuration.dataset.state = 'error';
                            contactPhoneEl.classList.add('re-phone-alert');
                            showErrorToast('该手机号未获取到使用时长，请核实真实性');
                        }
                    } catch (e) {
                        phoneDuration.textContent = '【查询失败】';
                        phoneDuration.dataset.state = 'error';
                        showTooltip('解析失败', window.innerWidth / 2, window.innerHeight / 2);
                    }
                },
                onerror: function(error) {
                    contactQueryBtn.disabled = false;
                    contactQueryBtn.textContent = '查询';
                    phoneDuration.textContent = '【查询失败】';
                    phoneDuration.dataset.state = 'error';
                    showTooltip('查询失败', window.innerWidth / 2, window.innerHeight / 2);
                }
            });
        });
    }

    if (contactEditBtn) {
        contactEditBtn.addEventListener('click', function() {
            const orderNo = getPanelOrderNo();

            if (!orderNo) {
                showTooltip('订单序号为空', window.innerWidth / 2, window.innerHeight / 2);
                return;
            }

            const editUrl = CONFIG.API.BASE_URL + CONFIG.API.ENDPOINTS.replenishAudit + `?out_order_no=${encodeURIComponent(orderNo)}`;
            openIframeModal(editUrl, '编辑联系人');
        });
    }

    const collapsibleHeader = panel.querySelector('.re-collapsible-header');
    const contactSection = document.getElementById('re-contact-section');
    const riskSection = document.getElementById('re-risk-section');

    // 风控预览 / 工作流：默认折叠（不写入任何存储），点击右侧箭头展开
    function resetCollapsibleSections() {
        [
            ['re-risk-section', 're-risk-toggle', '风控预览'],
            ['re-workflow-bar', 're-workflow-toggle', '工作流']
        ].forEach(function(item) {
            const section = document.getElementById(item[0]);
            const toggle = document.getElementById(item[1]);
            if (!section || !toggle) return;
            section.classList.add('re-section-collapsed');
            toggle.setAttribute('aria-expanded', 'false');
            toggle.setAttribute('aria-label', '展开' + item[2]);
        });
    }

    function bindCollapsibleSection(section, toggle, label) {
        if (!section || !toggle) return;
        const sync = function() {
            const collapsed = section.classList.contains('re-section-collapsed');
            toggle.setAttribute('aria-expanded', String(!collapsed));
            toggle.setAttribute('aria-label', (collapsed ? '展开' : '收起') + label);
        };
        sync();
        toggle.addEventListener('click', function(e) {
            e.stopPropagation();
            section.classList.toggle('re-section-collapsed');
            sync();
        });
    }
    bindCollapsibleSection(riskSection, document.getElementById('re-risk-toggle'), '风控预览');
    bindCollapsibleSection(document.getElementById('re-workflow-bar'), document.getElementById('re-workflow-toggle'), '工作流');

    if (collapsibleHeader) {
        collapsibleHeader.classList.add('collapsed');
        const infoCard = collapsibleHeader.closest('.re-info-card');
        if (infoCard) {
            infoCard.classList.add('re-card-collapsed');
        }
        collapsibleHeader.addEventListener('click', function(e) {
            if (e.target.closest('.re-edit-icon')) return;
            const isCollapsed = this.classList.toggle('collapsed');
            const infoList = this.nextElementSibling;
            const card = this.closest('.re-info-card');
            if (infoList) {
                infoList.classList.toggle('re-collapsed');
            }
            if (card) {
                card.classList.toggle('re-card-collapsed');
            }
            if (contactSection) {
                if (isCollapsed) {
                    contactSection.classList.remove('re-hidden');
                } else {
                    contactSection.classList.add('re-hidden');
                }
            }
            if (riskSection) {
                if (isCollapsed) {
                    riskSection.classList.remove('re-hidden');
                } else {
                    riskSection.classList.add('re-hidden');
                }
            }
        });
    }

    const staffAssignBtn = document.getElementById('re-btn-staff-assign');
    if (staffAssignBtn) {
        staffAssignBtn.addEventListener('click', function() {
            if (submitInProgress) { showTooltip('已有提交进行中，请等待完成', window.innerWidth / 2, window.innerHeight / 2); return; }

            const orderNo = getPanelOrderNo();

            if (!orderNo) {
                showTooltip('订单序号为空', window.innerWidth / 2, window.innerHeight / 2);
                return;
            }

            submitInProgress = true;
            getStaffName().then(staffName => {
                if (!staffName) {
                    submitInProgress = false;
                    showStaffInputModal();
                    return;
                }

                doStaffAssignViaIframe(orderNo, staffName, function(success, message) {
                    submitInProgress = false;
                    if (success) {
                        showSuccessToast('客服分配：' + staffName + ' 已完成！');
                    } else {
                        showTooltip(message || '客服分配失败', window.innerWidth / 2, window.innerHeight / 2);
                    }
                });
            }).catch(err => {
                submitInProgress = false;
                showStaffInputModal();
            });
        });
    }

    function doStaffAssignViaIframe(orderNo, staffName, callback) {
        let iframe = document.getElementById('re-assign-iframe');
        if (iframe) {
            iframe.remove();
        }

        iframe = document.createElement('iframe');
        iframe.id = 're-assign-iframe';
        iframe.style.cssText = 'position: fixed; left: -9999px; top: -9999px; width: 800px; height: 600px; opacity: 0; pointer-events: none;';
        document.body.appendChild(iframe);

        const assignUrl = CONFIG.API.BASE_URL + CONFIG.API.ENDPOINTS.paylogAllot + '?out_order_no=' + orderNo + '&is_sjmm=1';

        let loadTimeout = null;
        let completed = false;
        let formSubmitted = false;   // 表单已提交，等待 iframe 二次加载确认

        function cleanup() {
            if (loadTimeout) clearTimeout(loadTimeout);
            if (iframe) {
                setTimeout(() => {
                    if (iframe && iframe.parentNode) {
                        iframe.parentNode.removeChild(iframe);
                    }
                }, 1000);
            }
        }

        function handleResult(success, message) {
            if (completed) return;
            completed = true;
            cleanup();
            callback(success, message);
        }

        loadTimeout = setTimeout(() => {
            handleResult(false, 'iframe加载超时');
        }, 30000);

        iframe.onload = function() {
            if (completed) return;

            // 表单提交后的二次加载：服务端已受理，确认成功
            if (formSubmitted) {
                handleResult(true, '客服分配成功');
                return;
            }

            try {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;

                const videoSelect = iframeDoc.getElementById('video_review_staff_id');

                if (!videoSelect) {
                    handleResult(false, '未找到视频面审客服下拉框');
                    return;
                }

                let foundValue = null;
                const options = videoSelect.querySelectorAll('option');
                for (let i = 0; i < options.length; i++) {
                    const optionText = options[i].textContent.trim();
                    if (optionText === staffName || optionText.includes(staffName)) {
                        foundValue = options[i].value;
                        break;
                    }
                }

                if (!foundValue) {
                    handleResult(false, '未找到客服: ' + staffName);
                    return;
                }

                videoSelect.value = foundValue;

                const form = iframeDoc.getElementById('form-signup');
                if (!form) {
                    handleResult(false, '未找到表单');
                    return;
                }

                const submitBtn = form.querySelector('button[type="submit"], .btna');
                if (submitBtn) {
                    submitBtn.click();
                } else {
                    form.submit();
                }

                formSubmitted = true;
                // 兜底：AJAX 提交不触发二次加载时，超时后确认成功
                setTimeout(() => {
                    handleResult(true, '客服分配成功');
                }, 2000);

            } catch (e) {
                handleResult(false, '操作异常: ' + e.message);
            }
        };

        iframe.onerror = function() {
            handleResult(false, 'iframe加载失败');
        };

        iframe.src = assignUrl;
    }

    // Toast 堆叠容器（右下角）：容器与每条 toast 均不接收鼠标事件。
    // 旧实现是「顶部居中 + opacity:0 后不销毁 + z-index 最大且无 pointer-events:none」，
    // 第一次弹提示后会在屏幕顶部留下一个永久吞点击的透明层。
    function getToastStack() {
        let stack = document.getElementById('re-toast-stack');
        if (!stack) {
            stack = document.createElement('div');
            stack.id = 're-toast-stack';
            stack.style.cssText = `
                position: fixed;
                right: 20px;
                bottom: 20px;
                z-index: 2147483649;
                display: flex;
                flex-direction: column;
                align-items: flex-end;
                gap: 8px;
                pointer-events: none;
            `;
            document.body.appendChild(stack);
        }
        return stack;
    }

    // type: 'success' | 'error'
    function pushToast(message, type) {
        const stack = getToastStack();
        const isSuccess = type === 'success';
        const bg = isSuccess ? '#10b981' : '#dc2626';
        const shadow = isSuccess ? 'rgba(16, 185, 129, 0.35)' : 'rgba(220, 38, 38, 0.35)';
        const icon = isSuccess
            ? '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>'
            : '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>';

        const toast = document.createElement('div');
        toast.className = 're-toast re-toast-' + type;
        toast.style.cssText = `
            background: ${bg};
            color: #fff;
            padding: 10px 16px;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 500;
            box-shadow: 0 6px 20px ${shadow};
            display: flex;
            align-items: center;
            gap: 8px;
            max-width: 360px;
            opacity: 0;
            transform: translateY(8px);
            transition: opacity 0.25s ease, transform 0.25s ease;
            pointer-events: none;
        `;
        const iconWrap = document.createElement('span');
        iconWrap.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none;">${icon}</svg>`;
        const textWrap = document.createElement('span');
        textWrap.textContent = message;
        toast.appendChild(iconWrap.firstChild);
        toast.appendChild(textWrap);
        stack.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        }, CONFIG.TIME.clickDelay);

        // 淡出后真正从 DOM 移除，不留透明层
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(8px)';
            setTimeout(() => {
                if (toast.parentNode) toast.parentNode.removeChild(toast);
                if (stack && !stack.children.length && stack.parentNode) stack.parentNode.removeChild(stack);
            }, 300);
        }, CONFIG.TIME.toastDuration);
    }

    function showSuccessToast(message) {
        pushToast(message, 'success');
    }

    function showErrorToast(message) {
        pushToast(message, 'error');
    }

    const staffRemarkBtn = document.getElementById('re-btn-staff-remark');
    if (staffRemarkBtn) {
        staffRemarkBtn.addEventListener('click', function() {
            if (this.classList.contains('disabled') || this.hasAttribute('disabled')) {
                return;
            }
            if (submitInProgress) { showTooltip('已有提交进行中，请等待完成', window.innerWidth / 2, window.innerHeight / 2); return; }

            const orderNo = getPanelOrderNo();

            if (!orderNo) {
                showTooltip('订单序号为空', window.innerWidth / 2, window.innerHeight / 2);
                return;
            }

            updatePreview();
            const previewContentEl = document.getElementById('re-preview-content');
            const previewContent = previewContentEl ? previewContentEl.textContent.trim() : '';

            if (!previewContent) {
                showTooltip('即时预览内容为空', window.innerWidth / 2, window.innerHeight / 2);
                return;
            }

            submitInProgress = true;
            // 复用自动处理的公共提交函数（POST 直达，不再先 GET 预检）
            doStaffRemark(orderNo, previewContent, function(success, msg) {
                submitInProgress = false;
                if (success) {
                    showSuccessToast('客服备注 已添加！');
                } else {
                    showTooltip('备注提交失败' + (msg ? '（' + msg + '）' : ''), window.innerWidth / 2, window.innerHeight / 2);
                }
            });
        });
    }

    const riskRemarkBtn = document.getElementById('re-btn-risk-remark');
    if (riskRemarkBtn) {
        riskRemarkBtn.addEventListener('click', function() {
            if (this.classList.contains('disabled') || this.hasAttribute('disabled')) {
                return;
            }
            if (submitInProgress) { showTooltip('已有提交进行中，请等待完成', window.innerWidth / 2, window.innerHeight / 2); return; }

            const orderNo = getPanelOrderNo();

            if (!orderNo) {
                showTooltip('订单序号为空', window.innerWidth / 2, window.innerHeight / 2);
                return;
            }

            const riskPreviewEl = document.getElementById('re-risk-preview-text');
            const riskPreviewContent = riskPreviewEl ? riskPreviewEl.textContent.trim() : '';

            if (!riskPreviewContent || riskPreviewContent === '暂无数据') {
                showTooltip('风控预览内容为空', window.innerWidth / 2, window.innerHeight / 2);
                return;
            }

            submitInProgress = true;
            // 复用自动处理的公共收集+提交函数（与自动处理完全同源）
            doRiskRemark(orderNo, collectRiskRemarkData(), function(success, msg) {
                submitInProgress = false;
                if (success) {
                    showSuccessToast('风控备注 已添加！');
                } else {
                    showTooltip('备注提交失败' + (msg ? '（' + msg + '）' : ''), window.innerWidth / 2, window.innerHeight / 2);
                }
            });
        });
    }

    // 无锁模式按钮：点击进入/退出；进入前校验综合风险T1/T2、V4刷新（上锁命名恒为正常上锁）
    const noLockModeBtn = document.getElementById('re-btn-no-lock');
    if (noLockModeBtn) {
        noLockModeBtn.addEventListener('click', function() {
            if (!noLockModeActive) {
                // 手机成本未知（未抓到 / 已换单重置）时不可办理：无锁比例无从判定
                const costNow = parseMoneyInput(document.getElementById('re-phone-cost')?.value);
                if (costNow === null || costNow <= 0) {
                    showErrorToast('手机成本未知，不可办理无锁');
                    return;
                }
                const riskLevelText = (document.getElementById('re-risk-level')?.textContent || '').trim();
                if (!riskLevelText) {
                    showErrorToast('请等待风控刷新');
                    return;
                }
                if (!/T[12](?!\d)/i.test(riskLevelText)) {
                    showErrorToast('综合风险非T1/T2，不可办理无锁');
                    return;
                }
                const v4RiskText = (document.getElementById('re-v4-risk')?.textContent || '').trim();
                if (!v4RiskText) {
                    showErrorToast('请等待风控刷新');
                    return;
                }
                noLockModeActive = true;
                noLockOrderSnapshot = (document.getElementById('re-order-no')?.textContent || '').trim();
                noLockExpandSnapshot = document.getElementById('re-rent-expand')?.checked || false;
                refreshNoLockUI();
                showSuccessToast('无锁模式已开启');
            } else {
                exitNoLockMode();
                showSuccessToast('无锁模式已关闭');
            }
        });
    }

    // 流水输入/手机成本变化时重判无锁条件（按 ID 取值：花呗情况、微信分付）
    ['re-huabei-status', 're-wechat-fenfu', 're-phone-cost'].forEach(function(id) {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', revalidateNoLock);
    });

    // 区间输入提示：填了「5000-8000」这类多段数字时，明确告知按首值计算（手机成本只读不绑）
    ['re-huabei-status', 're-wechat-fenfu'].forEach(function(id) {
        const el = document.getElementById(id);
        if (el) el.addEventListener('blur', function() { detectMultiNumber(el); });
    });

    const autoProcessBtn = document.getElementById('re-btn-auto-process');
    if (autoProcessBtn) {
        autoProcessBtn.addEventListener('click', function() {
            if (submitInProgress) { showTooltip('已有提交进行中，请等待完成', window.innerWidth / 2, window.innerHeight / 2); return; }

            const orderNo = getPanelOrderNo();

            if (!orderNo) {
                showTooltip('订单序号为空', window.innerWidth / 2, window.innerHeight / 2);
                return;
            }

            const processOrderGeneration = orderContextGeneration;
            const orderResultSelect = document.getElementById('re-order-result');
            const orderResult = orderResultSelect ? orderResultSelect.value : '';

            // 无锁达标态：正常上锁行已隐藏，必填项切换为无锁结果
            const noLockQualified = isNoLockQualified();
            const requiredPriceInput = noLockQualified ? document.getElementById('re-expand-result') : document.getElementById('re-audit-result');
            const requiredPrice = requiredPriceInput ? requiredPriceInput.value.trim() : '';

            if (orderResult !== '取消' && !requiredPrice) {
                showTooltip(noLockQualified ? '请填写无锁结果' : ('请填写' + getLockLabel()), window.innerWidth / 2, window.innerHeight / 2);
                if (requiredPriceInput) requiredPriceInput.focus();
                return;
            }

            // 无锁模式 + 胶囊"不满足"：跳过客服分配，仅执行客服备注 + 风控备注
            const skipAssign = noLockModeActive && !noLockQualified;
            // 工作流预览：初始化节点链（芝麻分节点需「主动提交」设置与流水宝开关同时开启才上链）
            // 无锁模式：芝麻分节点上链但标 skipped「跳过芝麻分」（视觉告知这一步主动跳过）
            initWorkflowBar(zhimaAutoSubmitEnabled && isLiushuiBaoEnabled(), skipAssign, false, noLockModeActive);

            // 芝麻分自动提交（异步并行，不阻塞自动处理主流程；流水宝未开启时直接不参与）
            // 无锁模式：主动跳过，不调用 runZhimaSubmit（表单照常提交）
            const zhimaActive = zhimaAutoSubmitEnabled && isLiushuiBaoEnabled() && !noLockModeActive;
            if (zhimaActive) {
                runZhimaSubmit(false);
            }

            const originalContent = this.innerHTML;
            this.classList.add('processing');
            this.disabled = true;
            submitInProgress = true;

            getStaffName().then(staffName => {
                if (!staffName) {
                    autoProcessBtn.classList.remove('processing');
                    autoProcessBtn.disabled = false;
                    submitInProgress = false;
                    abortWorkflow(); // 复位工作流处理态，否则预览永久卡在「处理中」
                    showStaffInputModal();
                    return;
                }

                // 等待客服名期间若已切单，不能把新单正文提交到旧订单（含 A→B→A）。
                if (processOrderGeneration !== orderContextGeneration || orderNo !== getPanelOrderNo()
                    || orderNo !== readCurrentOrderNo()) {
                    autoProcessBtn.classList.remove('processing');
                    autoProcessBtn.disabled = false;
                    submitInProgress = false;
                    abortWorkflow();
                    showErrorToast('订单已切换，请在当前订单重新执行自动处理');
                    return;
                }
                updatePreview();
                updateRiskPreview();
                const previewContentEl = document.getElementById('re-preview-content');
                const previewContent = previewContentEl ? previewContentEl.textContent.trim() : '';

                const riskPreviewEl = document.getElementById('re-risk-preview-text');
                const riskPreviewContent = riskPreviewEl ? riskPreviewEl.textContent.trim() : '';

                const headerDataEl = panel.querySelector('.re-header-data');
                const headerData = headerDataEl ? headerDataEl.textContent.trim() : '';

                const productInfoEl = document.getElementById('re-product-info');
                const model = productInfoEl ? productInfoEl.textContent.trim() : '';
                // 与机型/备注一起固定提交时的标签，异步完成后不再读取可能已切换的面板。
                const orderTags = collectOrderTags();

                let name = cachedName || '';
                let shop = cachedShop || '';
                if (!shop && headerData) {
                    const shopMatch = headerData.match(/【([^】]+)】\s*$/);
                    if (shopMatch) {
                        shop = shopMatch[1];
                    }
                }

                let completed = 0;
                const total = skipAssign ? 2 : 3;
                const results = { assign: false, staffRemark: false, riskRemark: false };
                const failMsgs = [];   // 收集失败项原因，部分失败时透传到 Toast 便于定位
                let historyPromise = Promise.resolve(); // 记录历史的 Promise（reload 前等它完成）

                function checkAllCompleted() {
                    completed++;

                    if (completed === total) {
                        setTimeout(() => {
                            const successCount = (results.assign ? 1 : 0) + (results.staffRemark ? 1 : 0) + (results.riskRemark ? 1 : 0);

                            autoProcessBtn.classList.remove('processing');

                            if (successCount === total) {
                                autoProcessBtn.classList.add('completed');
                                autoProcessBtn.innerHTML = '<svg class="re-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>已完成';

                                const doneMsg = skipAssign ? '自动处理完成！已跳过客服分配（无锁不满足）' : '自动处理完成！';
                                showSuccessToast(doneMsg + (copyOk ? '，即时预览已复制' : '，预览复制失败'));

                                const now = new Date();
                                const record = {
                                    name: name,
                                    model: model,
                                    shop: shop,
                                    preview: riskPreviewContent,
                                    tags: orderTags,
                                    date: now.toISOString().split('T')[0],
                                    time: now.toTimeString().split(' ')[0]
                                };

                                historyPromise = saveHistoryRecord(record);
                                historyPromise.then(() => {
                                    setWorkflowNode('history', 'done', '已记录');
                                    renderHistoryRecords();
                                }).catch(err => {
                                    setWorkflowNode('history', 'failed', '记录失败');
                                });

                                setTimeout(async () => {
                                    autoProcessBtn.classList.remove('completed');
                                    autoProcessBtn.innerHTML = originalContent;
                                    autoProcessBtn.disabled = false;
                                    submitInProgress = false; // 释放互斥锁
                                    // 未开自动刷新时 5 秒后滑出；开启则保持到页面刷新
                                    hideWorkflowBar();

                                    if (autoRefreshEnabled) {
                                        // 等芝麻分和历史记录异步完成才刷新，避免中断导致部分动作未执行
                                        const waitTasks = [historyPromise];
                                        if (zhimaActive) waitTasks.push(waitZhimaDone());
                                        await Promise.allSettled(waitTasks);
                                        showSuccessToast('页面即将刷新...');
                                        setTimeout(() => {
                                            location.reload();
                                        }, 800);
                                    }
                                }, 2000);

                            } else {
                                autoProcessBtn.disabled = false;
                                submitInProgress = false; // 释放互斥锁（部分失败）
                                showSuccessToast(`自动处理完成！成功 ${successCount}/${total} 项` + (failMsgs.length ? '，' + failMsgs.join('；') : ''));
                                // 部分失败：记录历史不再执行（复制已在流程启动时完成），标记跳过让蛇爬完整条链
                                setWorkflowNode('history', 'skipped', '未执行');
                                hideWorkflowBar();
                            }
                        }, 300);
                    }
                }

                // 复制预览先行（工作流首节点）：启动即写入剪贴板，提交部分失败时文本也已就绪便于手动善后
                let copyOk = false;
                navigator.clipboard.writeText(previewContent).then(() => {
                    copyOk = true;
                    setWorkflowNode('copy', 'done', '已复制');
                }).catch(() => {
                    setWorkflowNode('copy', 'failed', '复制失败');
                });

                if (!skipAssign) {
                    doStaffAssign(orderNo, staffName, function(success, msg) {
                        results.assign = success;
                        if (!success) failMsgs.push('客服分配：' + (msg || '未知原因'));
                        setWorkflowNode('assign', success ? 'done' : 'failed', success ? '已分配' : '分配失败');
                        checkAllCompleted();
                    });
                }

                doStaffRemark(orderNo, previewContent, function(success, msg) {
                    results.staffRemark = success;
                    if (!success) failMsgs.push('客服备注：' + (msg || '未知原因'));
                    setWorkflowNode('remark', success ? 'done' : 'failed', success ? '已备注' : '备注失败');
                    checkAllCompleted();
                });

                doRiskRemark(orderNo, collectRiskRemarkData(), function(success, msg) {
                    results.riskRemark = success;
                    if (!success) failMsgs.push('风控备注：' + (msg || '未知原因'));
                    setWorkflowNode('risk', success ? 'done' : 'failed', success ? '已风控' : '风控失败');
                    checkAllCompleted();
                });

            }).catch(err => {
                autoProcessBtn.classList.remove('processing');
                autoProcessBtn.disabled = false;
                submitInProgress = false; // 释放互斥锁（getStaffName 失败）
                abortWorkflow(); // 异常路径同样复位工作流处理态
                showStaffInputModal();
            });
        });
    }

    function doStaffAssign(orderNo, staffName, callback) {
        doStaffAssignViaIframe(orderNo, staffName, function(success, message) {
            callback(success);
        });
    }

    function doStaffRemark(orderNo, content, callback) {
        if (!content) { callback(false); return; }

        GM_xmlhttpRequest({
            method: 'POST',
            url: CONFIG.API.BASE_URL + CONFIG.API.ENDPOINTS.staffRemark,
            data: 'classify=0&content=' + encodeURIComponent(content) + '&out_order_no=' + encodeURIComponent(orderNo),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            timeout: 15000,
            onload: function(response) {
                try {
                    const result = JSON.parse(response.responseText);
                    // 成功判定兜底：status 真值 / code 宽松等于0（兼容字符串"0"）/ success 字段
                    const ok = !!result.status || result.code == 0 || result.success == true;
                    callback(ok, ok ? '' : ('服务端返回: ' + String(response.responseText).slice(0, 100)));
                } catch (e) {
                    // 非 JSON 响应：2xx/3xx 均视为成功
                    // 后端为 PRG 模式：POST 提交成功返回 302 重定向（实测已确认），仅 4xx/5xx 为真失败
                    const ok = response.status >= 200 && response.status < 400;
                    callback(ok, ok ? '' : ('HTTP ' + response.status));
                }
            },
            onerror: function() { callback(false, '网络错误'); },
            ontimeout: function() { callback(false, '请求超时'); }
        });
    }

    function collectRiskRemarkData() {
        const wechatBill = (document.getElementById('re-wechat-flow')?.value || '').trim();
        const alipayBill = (document.getElementById('re-alipay-flow')?.value || '').trim();
        const alipayCreditScore = (document.getElementById('re-zhima-credit')?.value || '').trim();
        const huabeiLimit = (document.getElementById('re-huabei-status')?.value || '').trim();
        const fenfuLimit = (document.getElementById('re-wechat-fenfu')?.value || '').trim();
        const douyinPay = (document.getElementById('re-douyin-pay')?.value || '').trim();
        const meituanPay = (document.getElementById('re-meituan-pay')?.value || '').trim();
        const wechatCreditScore = (document.getElementById('re-wechat-credit-score')?.value || '').trim();
        const shareRent = (document.getElementById('re-share-rent')?.value || '').trim();

        let salary = '';
        const workOptionChecked = document.getElementById('re-work-option')?.checked || false;
        if (!workOptionChecked) {
            salary = '无任何工作情况证明';
        } else {
            const workContent = (document.getElementById('re-work-content')?.value || '').trim();
            const workAmount = (document.getElementById('re-work-amount')?.value || '').trim();
            const salaryType = (document.getElementById('re-salary-type')?.value || '').trim();
            const workProofValues = getMultiSelectValues('re-work-proof');
            salary = workContent;
            if (workAmount && salaryType) salary += (salary ? '，' : '') + salaryType + workAmount;
            else if (workAmount) salary += (salary ? '，' : '') + workAmount;
            if (workProofValues.length > 0) {
                salary += (salary ? '，' : '') + workProofValues.join('、');
            } else {
                salary += (salary ? '，' : '') + '无任何工作材料证明此工作';
            }
        }

        let oldDevice = '';
        const oldDeviceChecked = document.getElementById('re-old-device')?.checked;
        if (oldDeviceChecked) {
            const oldDeviceAmount = (document.getElementById('re-old-device-amount')?.value || '').trim();
            oldDevice = oldDeviceAmount ? '旧机置换：' + oldDeviceAmount : '旧机保留';
        } else {
            const oldDeviceType = (document.getElementById('re-old-device-type')?.value || '').trim();
            oldDevice = oldDeviceType || '旧机不保留';
        }

        // 收集原始备注
        let remarkParts = [];
        const otherRemark = (document.getElementById('re-other-remark')?.value || '').trim();
        if (otherRemark) {
            remarkParts.push(otherRemark);
        }

        // 支宝资产/微信余额：拼接到其他备注之后（不单独提交指定字段）
        const alipayAssets = (document.getElementById('re-alipay-assets')?.value || '').trim();
        const wechatBalanceText = (document.getElementById('re-wechat-balance')?.value || '').trim();
        if (alipayAssets) remarkParts.push('支宝资产：' + alipayAssets);
        if (wechatBalanceText) remarkParts.push('微信余额：' + wechatBalanceText);

        // 添加审核结果
        const auditPrice = (document.getElementById('re-audit-result')?.value || '').trim();
        const auditResult = (document.getElementById('re-order-result')?.value || '').trim();
        const noLockQualified = isNoLockQualified();
        if (auditPrice && auditResult && !noLockQualified) {
            if (noLockModeActive) {
                // 无锁内上锁方式恒为正常上锁
                remarkParts.push(getLockLabel() + '：' + auditPrice + '，' + auditResult);
            } else {
                remarkParts.push('方案一：' + auditPrice + ' ' + auditResult);
            }
        }

        // 添加拓展业务 / 无锁结果
        const expandPrice = (document.getElementById('re-expand-result')?.value || '').trim();
        if (noLockModeActive) {
            // 无锁模式：无锁结果段不依赖拓展开关（不达标时与正常上锁段并存）
            const expandResultQ = (document.getElementById('re-expand-order-result')?.value || '').trim();
            if (expandPrice) {
                remarkParts.push('无锁结果：' + expandPrice + '，' + expandResultQ);
            }
        } else {
            const expandChecked = document.getElementById('re-rent-expand')?.checked || false;
            if (expandChecked) {
                const expandType = (document.getElementById('re-expand-type')?.value || '').trim();
                const expandResult = (document.getElementById('re-expand-order-result')?.value || '').trim();
                if (expandType && expandPrice) {
                    remarkParts.push(expandType.replace(/：$/, '') + '：' + expandPrice + ' ' + expandResult);
                }
            }
        }

        // 添加降低幅度（达标态下价格取无锁结果）
        const phoneCostText = (document.getElementById('re-phone-cost')?.value || '').trim();
        const phoneCost = parseFloat(phoneCostText.replace(/[¥,]/g, '')) || 0;
        const auditPriceNum = parseFloat(noLockQualified ? expandPrice : auditPrice) || 0;
        const v4RiskText = (document.getElementById('re-v4-risk')?.textContent || '').trim();
        const v4Risk = parseFloat(v4RiskText) || 0;

        if (phoneCost > 0 && auditPriceNum > 0 && v4Risk > 0) {
            const ratio1 = auditPriceNum / phoneCost;
            const ratio2 = v4Risk / phoneCost;
            const reductionPercent = ((ratio1 - ratio2) * 100).toFixed(1);

            if (parseFloat(reductionPercent) < 0) {
                remarkParts.push('降低幅度：降低' + Math.abs(reductionPercent) + '%');
            } else {
                remarkParts.push('降低幅度：提高' + reductionPercent + '%');
            }
        }

        // 添加办理方式
        const handleMethod = (document.getElementById('re-handle-method')?.value || '').trim();
        if (handleMethod) {
            remarkParts.push('办理方式：' + handleMethod);
        }

        // 用分号连接所有备注部分
        const finalRemark = remarkParts.join('；');

        return {
            alipayCreditScore: alipayCreditScore,
            wechatCreditScore: wechatCreditScore,
            huabeiLimit: huabeiLimit,
            alipayBill: alipayBill,
            meituanPay: meituanPay,
            fenfuLimit: fenfuLimit,
            wechatBill: wechatBill,
            douyinPay: douyinPay,
            salary: salary,
            shareRent: shareRent,
            oldDevice: oldDevice,
            remark: finalRemark
        };
    }

    function doRiskRemark(orderNo, riskData, callback) {
        const dataParams = {
            operator: '1',
            budget: '',
            old_device: riskData.oldDevice || '',
            alipay_credit_score: riskData.alipayCreditScore || '',
            wechat_credit_score: riskData.wechatCreditScore || '',
            huabei_limit: riskData.huabeiLimit || '',
            alipay_bill: riskData.alipayBill || '',
            meituan_pay: riskData.meituanPay || '',
            fenfu_limit: riskData.fenfuLimit || '',
            wechat_bill: riskData.wechatBill || '',
            douyin_pay: riskData.douyinPay || '',
            salary: riskData.salary || '',
            share_rent: riskData.shareRent || '',
            remark: riskData.remark || '',
            out_order_no: orderNo
        };

        const dataStr = Object.keys(dataParams).map(key =>
            key + '=' + encodeURIComponent(dataParams[key])
        ).join('&');

        GM_xmlhttpRequest({
            method: 'POST',
            url: CONFIG.API.BASE_URL + CONFIG.API.ENDPOINTS.riskRemark,
            data: dataStr,
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            timeout: 15000,
            onload: function(response) {
                try {
                    const result = JSON.parse(response.responseText);
                    // 成功判定兜底：status 真值 / code 宽松等于0（兼容字符串"0"）/ success 字段
                    const ok = !!result.status || result.code == 0 || result.success == true;
                    callback(ok, ok ? '' : ('服务端返回: ' + String(response.responseText).slice(0, 100)));
                } catch (e) {
                    // 非 JSON 响应：2xx/3xx 均视为成功
                    // 后端为 PRG 模式：POST 提交成功返回 302 重定向（实测已确认），仅 4xx/5xx 为真失败
                    const ok = response.status >= 200 && response.status < 400;
                    callback(ok, ok ? '' : ('HTTP ' + response.status));
                }
            },
            onerror: function() { callback(false, '网络错误'); },
            ontimeout: function() { callback(false, '请求超时'); }
        });
    }

    function getAppearanceSettings() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE.appearanceKey);
            return saved ? JSON.parse(saved) : {};
        } catch (e) {
            return {};
        }
    }

    function saveAppearanceSettings(settings) {
        try {
            localStorage.setItem(CONFIG.STORAGE.appearanceKey, JSON.stringify(settings));
        } catch (e) {}
    }

    let reFontStyleEl = null;

    function applyFontSettings() {
        const settings = getAppearanceSettings();
        const fontSize = settings.fontSize !== undefined ? settings.fontSize : CONFIG.DEFAULTS.fontSize;
        const fontBold = settings.fontBold !== undefined ? settings.fontBold : CONFIG.DEFAULTS.fontBold;

        document.documentElement.style.setProperty('--re-fs-scale', fontSize / 14);

        if (!reFontStyleEl) {
            reFontStyleEl = document.createElement('style');
            document.head.appendChild(reFontStyleEl);
        }
        reFontStyleEl.textContent = fontBold ? '#re-system-panel, #re-system-panel *, [id^="re-"], [id^="re-"] * { font-weight: 600; }' : '';
    }

    // 标题栏配色：主色 → 深20% 渐变，文字色统一作用到标题/客户数据/客服名
    function applyHeaderSettings() {
        const settings = getAppearanceSettings();
        const headerBg = settings.headerBg || CONFIG.DEFAULTS.headerBg;
        const headerText = settings.headerTextColor || CONFIG.DEFAULTS.headerTextColor;
        const target = panel || document.documentElement;
        target.style.setProperty('--re-header-bg-1', headerBg);
        target.style.setProperty('--re-header-bg-2', adjustColor(headerBg, -20));
        target.style.setProperty('--re-header-text', headerText);
    }

    // 开关激活色：主色 → 亮30% 渐变，作用到全部 .re-switch；
    // 同步派生输入框背景（同色系半透明，保证文字可读）与聚焦光圈
    function hexToRgb(hex) {
        return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
    }

    function applySwitchColor() {
        const settings = getAppearanceSettings();
        const color = settings.switchOnColor || CONFIG.DEFAULTS.switchOnColor;
        const tint = settings.inputTint !== undefined ? settings.inputTint : CONFIG.DEFAULTS.inputTint;
        const target = panel || document.documentElement;
        target.style.setProperty('--re-switch-on-1', color);
        target.style.setProperty('--re-switch-on-2', adjustColor(color, 30));
        const rgb = hexToRgb(color);
        target.style.setProperty('--re-input-bg', `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${tint / 100})`);
        target.style.setProperty('--re-focus-ring', `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.12)`);
        // 强调色系派生：导航/操作按钮/无锁激活态共用（深色文字 + 各档透明度底/边）
        const a = (alpha) => `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
        target.style.setProperty('--re-accent', color);
        target.style.setProperty('--re-accent-dark', adjustColor(color, -25));
        target.style.setProperty('--re-accent-05', a(0.05));
        target.style.setProperty('--re-accent-10', a(0.1));
        target.style.setProperty('--re-accent-15', a(0.15));
        target.style.setProperty('--re-accent-20', a(0.2));
        target.style.setProperty('--re-accent-30', a(0.3));
        target.style.setProperty('--re-accent-50', a(0.5));
    }

    // 磨砂模式 / 交互组件白底 / 组件背景板透明度
    function applyAppearanceFlags() {
        const settings = getAppearanceSettings();
        const glassMode = settings.glassMode !== undefined ? settings.glassMode : CONFIG.DEFAULTS.glassMode;
        const compWhiteBg = settings.compWhiteBg !== undefined ? settings.compWhiteBg : CONFIG.DEFAULTS.compWhiteBg;
        const compOpacity = settings.compOpacity !== undefined ? settings.compOpacity : CONFIG.DEFAULTS.compOpacity;
        if (!panel) return;
        panel.classList.toggle('re-glass-off', !glassMode);
        panel.classList.toggle('re-no-comp-bg', !compWhiteBg);
        // 组件背景板：按透明度生成白色底（0=全透明，100=不透明白）
        panel.style.setProperty('--re-comp-bg', `rgba(255, 255, 255, ${compOpacity / 100})`);
    }

    function applyBackgroundSettings() {
        const settings = getAppearanceSettings();
        const bgColor = settings.bgColor || CONFIG.DEFAULTS.bgColor;
        const bgImage = settings.bgImage || '';
        const bgOpacity = settings.bgOpacity !== undefined ? settings.bgOpacity : CONFIG.DEFAULTS.bgOpacity;

        if (panel) {
            if (bgImage) {
                panel.style.background = `url(${bgImage}) center/cover no-repeat`;
                panel.dataset.customBg = 'image';
                if (panel.querySelector('.re-bg-overlay')) {
                    panel.querySelector('.re-bg-overlay').style.opacity = bgOpacity / 100;
                    panel.querySelector('.re-bg-overlay').style.background = bgColor;
                } else {
                    const overlay = document.createElement('div');
                    overlay.className = 're-bg-overlay';
                    overlay.style.cssText = `position:absolute;top:0;left:0;right:0;bottom:0;background:${bgColor};opacity:${bgOpacity/100};pointer-events:none;z-index:0;`;
                    panel.appendChild(overlay);
                }
            } else {
                panel.style.background = `linear-gradient(135deg, ${bgColor} 0%, ${adjustColor(bgColor, -20)} 50%, ${adjustColor(bgColor, -10)} 100%)`;
                panel.dataset.customBg = 'color';
                const overlay = panel.querySelector('.re-bg-overlay');
                if (overlay) overlay.remove();
            }

        }

        updatePreviewCard();
    }

    // ===== 背景图裁剪弹窗（V6.3.0）=====
    // 选图后先裁剪：视口按面板当前宽高比取景，滚轮/按钮缩放、拖动平移，确认后导出裁剪结果
    let bgCropBound = false;
    function openBgCropModal(dataURL, fileName) {
        const modal = document.getElementById('re-bg-crop-modal');
        const viewport = document.getElementById('re-bg-crop-viewport');
        const imgEl = document.getElementById('re-bg-crop-img');
        const scaleText = document.getElementById('re-bg-crop-scale-text');
        if (!modal || !viewport || !imgEl) return;

        const probe = new Image();
        probe.onload = function() {
            const naturalW = probe.naturalWidth, naturalH = probe.naturalHeight;
            if (!naturalW || !naturalH) return;

            // 视口尺寸：宽约 56vw，高按面板当前宽高比推算并限制在 60vh
            const panelAspect = (panel && panel.offsetWidth && panel.offsetHeight)
                ? panel.offsetWidth / panel.offsetHeight : 1.5;
            let vw = Math.min(window.innerWidth * 0.56, 820);
            let vh = vw / panelAspect;
            const maxH = window.innerHeight * 0.6;
            if (vh > maxH) { vh = maxH; vw = vh * panelAspect; }
            viewport.style.height = vh + 'px';

            imgEl.src = dataURL;
            modal.classList.add('re-modal-visible');

            // 三种基础模式 + 统一缩放系数 z：适配(全图可见) / 满铺(不留空) / 拉伸(填满取景框，允许变形)
            const containS = Math.min(vw / naturalW, vh / naturalH);
            const coverS = Math.max(vw / naturalW, vh / naturalH);
            const stretchSx = vw / naturalW, stretchSy = vh / naturalH;
            let base = 'stretch', z = 1, x = 0, y = 0; // 默认拉伸适配

            function curScales() {
                const b = base === 'contain' ? containS : (base === 'cover' ? coverS : null);
                return b ? [b * z, b * z] : [stretchSx * z, stretchSy * z];
            }

            const api = {
                clampPos() {
                    // 图大于视口：边贴钳制；图小于视口：允许在视口内自由拖动定位（不再锁死居中）
                    const [sx, sy] = curScales();
                    x = Math.min(Math.max(0, vw - naturalW * sx), Math.max(Math.min(0, vw - naturalW * sx), x));
                    y = Math.min(Math.max(0, vh - naturalH * sy), Math.max(Math.min(0, vh - naturalH * sy), y));
                },
                render() {
                    const [sx, sy] = curScales();
                    imgEl.style.width = naturalW + 'px';
                    imgEl.style.height = naturalH + 'px';
                    imgEl.style.transform = `translate(${x}px, ${y}px) scale(${sx}, ${sy})`;
                    if (scaleText) scaleText.textContent = Math.round(z * 100) + '%';
                },
                setBase(b) {
                    base = b; z = 1;
                    const [sx, sy] = curScales();
                    x = (vw - naturalW * sx) / 2; y = (vh - naturalH * sy) / 2;
                    api.render();
                },
                zoomAt(cx, cy, factor) {
                    const nz = Math.min(5, Math.max(0.2, z * factor));
                    x = cx - (cx - x) * (nz / z);
                    y = cy - (cy - y) * (nz / z);
                    z = nz;
                    api.clampPos(); api.render();
                },
                pan(dx, dy) { x += dx; y += dy; api.clampPos(); api.render(); },
                zoomCenter(f) { api.zoomAt(vw / 2, vh / 2, f); },
                reset() { api.setBase('contain'); },   // 适配=全图完整可见
                cover() { api.setBase('cover'); },     // 满铺=恰好铺满不留空
                stretch() { api.setBase('stretch'); }, // 拉伸=填满取景框（宽高比不同则变形）
                close(confirm) {
                    if (confirm) {
                        // 导出=所见即所得：输出取景框画面（比例=面板比例），长边上限 2048；露底区域填背板色
                        const [sx, sy] = curScales();
                        const outW = vw >= vh ? 2048 : Math.round(2048 * vw / vh);
                        const outH = vh > vw ? 2048 : Math.round(2048 * vh / vw);
                        const canvas = document.createElement('canvas');
                        canvas.width = outW;
                        canvas.height = outH;
                        const ctx = canvas.getContext('2d');
                        ctx.fillStyle = (getAppearanceSettings().bgColor || CONFIG.DEFAULTS.bgColor);
                        ctx.fillRect(0, 0, outW, outH);
                        // 按视口→输出画布的映射绘制，屏幕上看到的拉伸/位置原样烘焙进图
                        ctx.setTransform(outW / vw, 0, 0, outH / vh, 0, 0);
                        ctx.drawImage(probe, x, y, naturalW * sx, naturalH * sy);
                        ctx.setTransform(1, 0, 0, 1, 0, 0);
                        const out = canvas.toDataURL('image/jpeg', 0.92);

                        const newSettings = getAppearanceSettings();
                        newSettings.bgImage = out;
                        saveAppearanceSettings(newSettings);
                        const nameEl = document.getElementById('re-bg-image-name');
                        if (nameEl) { nameEl.textContent = fileName; nameEl.title = fileName; }
                        const clearBtnEl = document.getElementById('re-clear-bg-image');
                        if (clearBtnEl) clearBtnEl.style.display = 'inline-flex';
                        applyBackgroundSettings();
                        showSuccessToast('背景图片已裁剪并应用');
                    } else {
                        const inputEl = document.getElementById('re-setting-bg-image');
                        if (inputEl) inputEl.value = '';
                    }
                    modal.classList.remove('re-modal-visible');
                    openBgCropModal._api = null;
                }
            };
            openBgCropModal._api = api;
            api.render();

            // 事件只绑定一次，每次会话通过 _api 转发到当前闭包
            if (bgCropBound) return;
            bgCropBound = true;
            let dragging = false, lastX = 0, lastY = 0;

            viewport.addEventListener('pointerdown', function(e) {
                if (!openBgCropModal._api) return;
                dragging = true; lastX = e.clientX; lastY = e.clientY;
                viewport.setPointerCapture(e.pointerId);
            });
            viewport.addEventListener('pointermove', function(e) {
                if (!dragging || !openBgCropModal._api) return;
                openBgCropModal._api.pan(e.clientX - lastX, e.clientY - lastY);
                lastX = e.clientX; lastY = e.clientY;
            });
            const stopDrag = () => { dragging = false; };
            viewport.addEventListener('pointerup', stopDrag);
            viewport.addEventListener('pointercancel', stopDrag);

            viewport.addEventListener('wheel', function(e) {
                if (!openBgCropModal._api) return;
                e.preventDefault();
                const rect = viewport.getBoundingClientRect();
                openBgCropModal._api.zoomAt(e.clientX - rect.left, e.clientY - rect.top, e.deltaY < 0 ? 1.12 : 1 / 1.12);
            }, { passive: false });

            document.getElementById('re-bg-crop-zoom-in').addEventListener('click', () => openBgCropModal._api && openBgCropModal._api.zoomCenter(1.2));
            document.getElementById('re-bg-crop-zoom-out').addEventListener('click', () => openBgCropModal._api && openBgCropModal._api.zoomCenter(1 / 1.2));
            document.getElementById('re-bg-crop-reset').addEventListener('click', () => openBgCropModal._api && openBgCropModal._api.reset());
            document.getElementById('re-bg-crop-cover').addEventListener('click', () => openBgCropModal._api && openBgCropModal._api.cover());
            document.getElementById('re-bg-crop-stretch').addEventListener('click', () => openBgCropModal._api && openBgCropModal._api.stretch());
            document.getElementById('re-bg-crop-cancel').addEventListener('click', () => openBgCropModal._api && openBgCropModal._api.close(false));
            document.getElementById('re-bg-crop-close').addEventListener('click', () => openBgCropModal._api && openBgCropModal._api.close(false));
            document.getElementById('re-bg-crop-ok').addEventListener('click', () => openBgCropModal._api && openBgCropModal._api.close(true));
        };
        probe.src = dataURL;
    }

    function adjustColor(hex, amount) {
        let r = parseInt(hex.slice(1, 3), 16);
        let g = parseInt(hex.slice(3, 5), 16);
        let b = parseInt(hex.slice(5, 7), 16);
        r = Math.max(0, Math.min(255, r + amount));
        g = Math.max(0, Math.min(255, g + amount));
        b = Math.max(0, Math.min(255, b + amount));
        return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
    }

    function updatePreviewCard() {
        const previewInner = document.getElementById('re-bg-preview-inner');
        if (!previewInner) return;

        const settings = getAppearanceSettings();
        const bgColor = settings.bgColor || CONFIG.DEFAULTS.bgColor;
        const bgImage = settings.bgImage || '';
        const bgOpacity = settings.bgOpacity !== undefined ? settings.bgOpacity : CONFIG.DEFAULTS.bgOpacity;

        previewInner.innerHTML = '';
        previewInner.style.position = 'relative';
        previewInner.style.overflow = 'hidden';

        if (bgImage) {
            previewInner.style.background = `url(${bgImage}) center/cover no-repeat`;
            const overlay = document.createElement('div');
            overlay.style.cssText = `position:absolute;top:0;left:0;right:0;bottom:0;background:${bgColor};opacity:${bgOpacity/100}`;
            previewInner.appendChild(overlay);
        } else {
            previewInner.style.background = `linear-gradient(135deg, ${bgColor} 0%, ${adjustColor(bgColor, -20)} 50%, ${adjustColor(bgColor, -10)} 100%)`;
        }
    }

    function initAppearanceSettings() {
        const settings = getAppearanceSettings();

        const colorInput = document.getElementById('re-setting-bg-color');
        const imageInput = document.getElementById('re-setting-bg-image');
        const opacityInput = document.getElementById('re-setting-bg-opacity');
        const opacityValue = document.getElementById('re-opacity-value');
        const imageName = document.getElementById('re-bg-image-name');
        const clearBtn = document.getElementById('re-clear-bg-image');
        const resetBtn = document.getElementById('re-reset-bg-color');

        if (colorInput) {
            colorInput.value = settings.bgColor || CONFIG.DEFAULTS.bgColor;
            colorInput.addEventListener('input', function() {
                const newSettings = getAppearanceSettings();
                newSettings.bgColor = this.value;
                saveAppearanceSettings(newSettings);
                applyBackgroundSettings();
            });
        }

        if (resetBtn) {
            resetBtn.addEventListener('click', function() {
                const newSettings = getAppearanceSettings();
                newSettings.bgColor = CONFIG.DEFAULTS.bgColor;
                saveAppearanceSettings(newSettings);
                if (colorInput) colorInput.value = CONFIG.DEFAULTS.bgColor;
                applyBackgroundSettings();
            });
        }

        // 标题栏背景色 / 文字颜色
        const headerBgInput = document.getElementById('re-setting-header-bg');
        const headerBgReset = document.getElementById('re-reset-header-bg');
        const headerTextInput = document.getElementById('re-setting-header-text');
        const headerTextReset = document.getElementById('re-reset-header-text');

        if (headerBgInput) {
            headerBgInput.value = settings.headerBg || CONFIG.DEFAULTS.headerBg;
            headerBgInput.addEventListener('input', function() {
                const newSettings = getAppearanceSettings();
                newSettings.headerBg = this.value;
                saveAppearanceSettings(newSettings);
                applyHeaderSettings();
            });
        }

        if (headerBgReset) {
            headerBgReset.addEventListener('click', function() {
                const newSettings = getAppearanceSettings();
                newSettings.headerBg = CONFIG.DEFAULTS.headerBg;
                saveAppearanceSettings(newSettings);
                if (headerBgInput) headerBgInput.value = CONFIG.DEFAULTS.headerBg;
                applyHeaderSettings();
            });
        }

        if (headerTextInput) {
            headerTextInput.value = settings.headerTextColor || CONFIG.DEFAULTS.headerTextColor;
            headerTextInput.addEventListener('input', function() {
                const newSettings = getAppearanceSettings();
                newSettings.headerTextColor = this.value;
                saveAppearanceSettings(newSettings);
                applyHeaderSettings();
            });
        }

        if (headerTextReset) {
            headerTextReset.addEventListener('click', function() {
                const newSettings = getAppearanceSettings();
                newSettings.headerTextColor = CONFIG.DEFAULTS.headerTextColor;
                saveAppearanceSettings(newSettings);
                if (headerTextInput) headerTextInput.value = CONFIG.DEFAULTS.headerTextColor;
                applyHeaderSettings();
            });
        }

        // 开关激活色
        const switchColorInput = document.getElementById('re-setting-switch-color');
        const switchColorReset = document.getElementById('re-reset-switch-color');

        if (switchColorInput) {
            switchColorInput.value = settings.switchOnColor || CONFIG.DEFAULTS.switchOnColor;
            switchColorInput.addEventListener('input', function() {
                const newSettings = getAppearanceSettings();
                newSettings.switchOnColor = this.value;
                saveAppearanceSettings(newSettings);
                applySwitchColor();
            });
        }

        if (switchColorReset) {
            switchColorReset.addEventListener('click', function() {
                const newSettings = getAppearanceSettings();
                newSettings.switchOnColor = CONFIG.DEFAULTS.switchOnColor;
                saveAppearanceSettings(newSettings);
                if (switchColorInput) switchColorInput.value = CONFIG.DEFAULTS.switchOnColor;
                applySwitchColor();
            });
        }

        // 磨砂模式 / 交互组件白底
        const glassModeInput = document.getElementById('re-setting-glass-mode');
        const compWhiteBgInput = document.getElementById('re-setting-comp-white-bg');

        if (glassModeInput) {
            glassModeInput.checked = settings.glassMode !== undefined ? settings.glassMode : CONFIG.DEFAULTS.glassMode;
            glassModeInput.addEventListener('change', function() {
                const newSettings = getAppearanceSettings();
                newSettings.glassMode = this.checked;
                saveAppearanceSettings(newSettings);
                applyAppearanceFlags();
            });
        }

        if (compWhiteBgInput) {
            compWhiteBgInput.checked = settings.compWhiteBg !== undefined ? settings.compWhiteBg : CONFIG.DEFAULTS.compWhiteBg;
            compWhiteBgInput.addEventListener('change', function() {
                const newSettings = getAppearanceSettings();
                newSettings.compWhiteBg = this.checked;
                saveAppearanceSettings(newSettings);
                applyAppearanceFlags();
            });
        }

        // 组件背景透明度
        const compOpacityInput = document.getElementById('re-setting-comp-opacity');
        const compOpacityValue = document.getElementById('re-comp-opacity-value');

        if (compOpacityInput) {
            compOpacityInput.value = settings.compOpacity !== undefined ? settings.compOpacity : CONFIG.DEFAULTS.compOpacity;
            if (compOpacityValue) compOpacityValue.textContent = compOpacityInput.value + '%';
            compOpacityInput.addEventListener('input', function() {
                const newSettings = getAppearanceSettings();
                newSettings.compOpacity = parseInt(this.value, 10) || 0;
                saveAppearanceSettings(newSettings);
                if (compOpacityValue) compOpacityValue.textContent = this.value + '%';
                applyAppearanceFlags();
            });
        }

        // 输入框染色浓度
        const inputTintInput = document.getElementById('re-setting-input-tint');
        const inputTintValue = document.getElementById('re-input-tint-value');

        if (inputTintInput) {
            inputTintInput.value = settings.inputTint !== undefined ? settings.inputTint : CONFIG.DEFAULTS.inputTint;
            if (inputTintValue) inputTintValue.textContent = inputTintInput.value + '%';
            inputTintInput.addEventListener('input', function() {
                const newSettings = getAppearanceSettings();
                newSettings.inputTint = parseInt(this.value, 10) || 0;
                saveAppearanceSettings(newSettings);
                if (inputTintValue) inputTintValue.textContent = this.value + '%';
                applySwitchColor();
            });
        }

        if (imageInput) {
            imageInput.addEventListener('change', function(e) {
                const file = e.target.files[0];
                if (!file) return;

                if (file.size > 5 * 1024 * 1024) {
                    alert('图片大小不能超过5MB');
                    imageInput.value = '';
                    return;
                }

                const reader = new FileReader();
                reader.onload = function(event) {
                    // 先进裁剪弹窗：按面板宽高比取景（缩放+拖动），确认后才保存应用
                    openBgCropModal(event.target.result, file.name);
                };
                reader.readAsDataURL(file);
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', function() {
                const newSettings = getAppearanceSettings();
                delete newSettings.bgImage;
                saveAppearanceSettings(newSettings);

                if (imageInput) imageInput.value = '';
                if (imageName) imageName.textContent = '';
                this.style.display = 'none';

                applyBackgroundSettings();
            });
        }

        if (opacityInput && opacityValue) {
            opacityInput.value = settings.bgOpacity !== undefined ? settings.bgOpacity : CONFIG.DEFAULTS.bgOpacity;
            opacityValue.textContent = opacityInput.value + '%';

            opacityInput.addEventListener('input', function() {
                const value = parseInt(this.value, 10);
                if (opacityValue) opacityValue.textContent = value + '%';

                const newSettings = getAppearanceSettings();
                newSettings.bgOpacity = value;
                saveAppearanceSettings(newSettings);

                applyBackgroundSettings();
            });
        }

        const fontSizeInput = document.getElementById('re-setting-font-size');
        const fontSizeValue = document.getElementById('re-font-size-value');
        const fontBoldInput = document.getElementById('re-setting-font-bold');

        if (fontSizeInput && fontSizeValue) {
            fontSizeInput.value = settings.fontSize !== undefined ? settings.fontSize : CONFIG.DEFAULTS.fontSize;
            fontSizeValue.textContent = fontSizeInput.value + 'px';

            fontSizeInput.addEventListener('input', function() {
                const value = parseInt(this.value, 10);
                fontSizeValue.textContent = value + 'px';

                const newSettings = getAppearanceSettings();
                newSettings.fontSize = value;
                saveAppearanceSettings(newSettings);

                applyFontSettings();
            });
        }

        if (fontBoldInput) {
            fontBoldInput.checked = settings.fontBold !== undefined ? settings.fontBold : CONFIG.DEFAULTS.fontBold;

            fontBoldInput.addEventListener('change', function() {
                const newSettings = getAppearanceSettings();
                newSettings.fontBold = this.checked;
                saveAppearanceSettings(newSettings);

                applyFontSettings();
            });
        }

        if (settings.bgImage && imageName) {
            imageName.textContent = '已设置背景图片';
            if (clearBtn) clearBtn.style.display = 'inline-flex';
        }

        updatePreviewCard();
        applyBackgroundSettings();
    }

    function addPanelButton() {
        const viewButton = document.querySelector('button.show-sensitive-data');
        if (!viewButton || viewButton.dataset.panelButtonAdded) return;

        const panelBtn = document.createElement('button');
        panelBtn.type = 'button';
        panelBtn.className = 're-panel-btn';
        panelBtn.textContent = '视频面审';
        panelBtn.style.marginLeft = '4px';
        panelBtn.title = '打开系统管理面板';

        panelBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            currentOrderRow = viewButton.closest('#table tbody tr');
            if (viewButton.dataset.id) {
                togglePanel(true);
            }
        });

        viewButton.insertAdjacentElement('afterend', panelBtn);
        viewButton.dataset.panelButtonAdded = 'true';
    }

    const panelBtnStyle = document.createElement('style');
    panelBtnStyle.textContent = `
        .re-panel-btn {
            border: none;
            background: #18181b;
            color: #fafafa;
            font-size: 12px;
            font-weight: 600;
            letter-spacing: .5px;
            padding: 0 13px;
            height: 28px;
            line-height: 28px;
            border-radius: 6px;
            cursor: pointer;
            box-shadow: 0 1px 2px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.08);
            transition: transform .15s ease, box-shadow .15s ease, background .15s ease;
            vertical-align: middle;
        }
        .re-panel-btn:hover {
            background: #27272a;
            transform: translateY(-1px);
            box-shadow: 0 3px 8px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.1);
        }
        .re-panel-btn:active {
            transform: translateY(0) scale(.97);
            box-shadow: 0 1px 2px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.08);
        }
    `;
    document.head.appendChild(panelBtnStyle);

    // 工作流下方的「审单客服」字段：点击/回车复制整行文本
    function initAuditStaffCopy() {
        const copyEl = document.getElementById('re-audit-staff-copy');
        if (!copyEl || copyEl.dataset.copyBound === 'true') return;

        const copyAuditStaff = function() {
            const nameEl = document.getElementById('re-audit-staff-name');
            const name = (nameEl?.textContent || '').trim();
            if (!name || name === '--') {
                showTooltip('未获取到审单客服姓名', window.innerWidth / 2, window.innerHeight / 2);
                return;
            }
            navigator.clipboard.writeText(name).then(function() {
                showSuccessToast('已复制：' + name);
            }).catch(function() {
                showTooltip('复制失败，请手动复制', window.innerWidth / 2, window.innerHeight / 2);
            });
        };

        copyEl.addEventListener('click', copyAuditStaff);
        copyEl.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                copyAuditStaff();
            }
        });
        copyEl.dataset.copyBound = 'true';
    }

    addPanelButton();
    initAuditStaffCopy();
    applyFontSettings();
    applyHeaderSettings();
    applySwitchColor();
    applyAppearanceFlags();
    renderWorkflowPreview(); // 工作流条常驻：启动即展示自动处理将执行的节点链

    function initAnalysisEvents() {
        // 趋势图范围切换（近7天/近14天/本月/上月），机型图联动同一范围
        const analysisRangeTabs = document.getElementById('re-analysis-range');
        if (analysisRangeTabs) {
            analysisRangeTabs.addEventListener('click', function(e) {
                const btn = e.target.closest('.re-rtab');
                if (!btn) return;
                analysisRangeTabs.querySelectorAll('.re-rtab').forEach(t => t.classList.remove('on'));
                btn.classList.add('on');
                analysisRange = btn.dataset.range;
                renderAnalysisData();
                renderModelAnalysis();
            });
        }

        // 机型图 Top N 切换
        const modelRangeTabs = document.getElementById('re-model-range');
        if (modelRangeTabs) {
            modelRangeTabs.addEventListener('click', function(e) {
                const btn = e.target.closest('.re-rtab');
                if (!btn) return;
                modelRangeTabs.querySelectorAll('.re-rtab').forEach(t => t.classList.remove('on'));
                btn.classList.add('on');
                modelTopN = parseInt(btn.dataset.top, 10) || 5;
                renderModelAnalysis();
            });
        }
    }

    window.addEventListener('resize', () => {
        if (lazyInit.analysis) {
            const analysisPage = document.getElementById('re-page-analysis');
            if (analysisPage && analysisPage.style.display !== 'none') {
                renderAnalysisData();
                renderModelAnalysis();
            }
        }
    });

})();
