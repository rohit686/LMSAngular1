import { Component, computed, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import * as i0 from "@angular/core";
const _forTrack0 = ($index, $item) => $item.label;
const _forTrack1 = ($index, $item) => $item.building;
function App_Conditional_19_Template(rf, ctx) { if (rf & 1) {
    const _r1 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "nav", 13)(1, "button", 36);
    i0.ɵɵlistener("click", function App_Conditional_19_Template_button_click_1_listener() { i0.ɵɵrestoreView(_r1); const ctx_r1 = i0.ɵɵnextContext(); return i0.ɵɵresetView(ctx_r1.notify("Dashboard selected")); });
    i0.ɵɵtext(2, "Dashboard");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "button", 36);
    i0.ɵɵlistener("click", function App_Conditional_19_Template_button_click_3_listener() { i0.ɵɵrestoreView(_r1); const ctx_r1 = i0.ɵɵnextContext(); return i0.ɵɵresetView(ctx_r1.notify("Elevator list selected")); });
    i0.ɵɵtext(4, "Elevators");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(5, "button", 36);
    i0.ɵɵlistener("click", function App_Conditional_19_Template_button_click_5_listener() { i0.ɵɵrestoreView(_r1); const ctx_r1 = i0.ɵɵnextContext(); return i0.ɵɵresetView(ctx_r1.notify("Service calls selected")); });
    i0.ɵɵtext(6, "Service calls");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(7, "button", 36);
    i0.ɵɵlistener("click", function App_Conditional_19_Template_button_click_7_listener() { i0.ɵɵrestoreView(_r1); const ctx_r1 = i0.ɵɵnextContext(); return i0.ɵɵresetView(ctx_r1.notify("AMC contracts selected")); });
    i0.ɵɵtext(8, "AMC contracts");
    i0.ɵɵelementEnd()();
} }
function App_For_32_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "article", 20)(1, "span", 37);
    i0.ɵɵtext(2);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "div", 38)(4, "p");
    i0.ɵɵtext(5);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "strong");
    i0.ɵɵtext(7);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(8, "small");
    i0.ɵɵtext(9);
    i0.ɵɵelementEnd()();
    i0.ɵɵelementStart(10, "span", 39);
    i0.ɵɵtext(11, "\u2197");
    i0.ɵɵelementEnd()();
} if (rf & 2) {
    const metric_r3 = ctx.$implicit;
    i0.ɵɵadvance();
    i0.ɵɵclassMap(metric_r3.color);
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(metric_r3.icon);
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(metric_r3.label);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(metric_r3.value);
    i0.ɵɵadvance();
    i0.ɵɵclassMap(metric_r3.noteColor);
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(metric_r3.note);
} }
function App_For_46_Template(rf, ctx) { if (rf & 1) {
    const _r4 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "button", 40);
    i0.ɵɵlistener("click", function App_For_46_Template_button_click_0_listener() { const action_r5 = i0.ɵɵrestoreView(_r4).$implicit; const ctx_r1 = i0.ɵɵnextContext(); return i0.ɵɵresetView(ctx_r1.notify(action_r5.message)); });
    i0.ɵɵelementStart(1, "span", 41);
    i0.ɵɵtext(2);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "span");
    i0.ɵɵtext(4);
    i0.ɵɵelementEnd()();
} if (rf & 2) {
    const action_r5 = ctx.$implicit;
    i0.ɵɵadvance();
    i0.ɵɵclassMap(action_r5.color);
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(action_r5.icon);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(action_r5.label);
} }
function App_For_60_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "article", 28)(1, "span", 42);
    i0.ɵɵtext(2, "\u2302");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "div", 43)(4, "strong");
    i0.ɵɵtext(5);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "small");
    i0.ɵɵtext(7);
    i0.ɵɵelementEnd()();
    i0.ɵɵelementStart(8, "span", 44);
    i0.ɵɵtext(9);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(10, "span", 45);
    i0.ɵɵtext(11, "\u203A");
    i0.ɵɵelementEnd()();
} if (rf & 2) {
    const service_r6 = ctx.$implicit;
    i0.ɵɵadvance(5);
    i0.ɵɵtextInterpolate(service_r6.building);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(service_r6.details);
    i0.ɵɵadvance();
    i0.ɵɵclassMap(service_r6.priorityClass);
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(service_r6.priority);
} }
function App_For_74_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "article", 31)(1, "span", 46);
    i0.ɵɵtext(2, "\u25F7");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "div", 43)(4, "strong");
    i0.ɵɵtext(5);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "small");
    i0.ɵɵtext(7);
    i0.ɵɵelementStart(8, "span", 47);
    i0.ɵɵtext(9, "\u2022");
    i0.ɵɵelementEnd();
    i0.ɵɵtext(10);
    i0.ɵɵelementEnd()();
    i0.ɵɵelementStart(11, "span", 48);
    i0.ɵɵtext(12);
    i0.ɵɵelementEnd()();
} if (rf & 2) {
    const contract_r7 = ctx.$implicit;
    i0.ɵɵadvance(5);
    i0.ɵɵtextInterpolate(contract_r7.building);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate1("", contract_r7.lift, " ");
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate1(" ", contract_r7.date);
    i0.ɵɵadvance();
    i0.ɵɵclassMap(contract_r7.urgencyClass);
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(contract_r7.remaining);
} }
function App_Conditional_96_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 35);
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r1 = i0.ɵɵnextContext();
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(ctx_r1.toast());
} }
export class App {
    menuOpen = signal(false, /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "menuOpen" }] : /* istanbul ignore next */ []));
    showAllService = signal(false, /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "showAllService" }] : /* istanbul ignore next */ []));
    showAllExpiring = signal(false, /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "showAllExpiring" }] : /* istanbul ignore next */ []));
    toast = signal('', /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "toast" }] : /* istanbul ignore next */ []));
    metrics = [
        { label: 'Total Elevators', value: '387', note: 'Across all sites', icon: '▥', color: 'blue', noteColor: 'muted' },
        { label: 'Active AMC', value: '352', note: '92% of elevators', icon: '✓', color: 'orange', noteColor: 'positive' },
        { label: 'Service Due', value: '24', note: 'Requires attention', icon: '⌕', color: 'purple', noteColor: 'negative' },
        { label: 'AMC Expiring', value: '18', note: 'Next 30 days', icon: '◷', color: 'green', noteColor: 'warning' },
        { label: 'Open Service Calls', value: '9', note: 'Currently active', icon: '☏', color: 'red', noteColor: 'negative' },
        { label: 'New Installations', value: '3', note: 'This month', icon: '▤', color: 'navy', noteColor: 'muted' },
    ];
    actions = [
        { label: 'AMC Project', message: 'New AMC project started', icon: '▣', color: 'blue', },
        { label: 'Log Service Call', message: 'Service call form opened', icon: '⌕', color: 'orange', },
        { label: 'Create Inventory', message: 'Inventory form opened', icon: '▤', color: 'green', },
        { label: 'Create Quotation', message: 'Quotation form opened', icon: '▧', color: 'purple', },
    ];
    services = [
        { building: 'ABC Tower', details: 'Lift 03  ·  10:30 AM', priority: 'High', priorityClass: 'high' },
        { building: 'Skyline Heights', details: 'Lift 01  ·  12:00 PM', priority: 'Medium', priorityClass: 'medium' },
        { building: 'Green Plaza', details: 'Lift 02  ·  02:30 PM', priority: 'Low', priorityClass: 'low' },
        { building: 'Landmark Residency', details: 'Lift 04  ·  04:00 PM', priority: 'Low', priorityClass: 'low' },
    ];
    contracts = [
        { building: 'Service completed at ABC Tower', lift: 'Lift 03', date: 'Expires 22 Oct', remaining: '5 days', urgencyClass: 'urgent' },
        { building: 'Skyline Heights', lift: 'Lift 01', date: 'Expires 28 Oct', remaining: '11 days', urgencyClass: 'soon' },
        { building: 'Green Plaza', lift: 'Lift 02', date: 'Expires 04 Nov', remaining: '18 days', urgencyClass: 'normal' },
    ];
    visibleServices = computed(() => this.showAllService() ? this.services : this.services.slice(0, 3), /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "visibleServices" }] : /* istanbul ignore next */ []));
    visibleContracts = computed(() => this.showAllExpiring() ? this.contracts : this.contracts.slice(0, 2), /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "visibleContracts" }] : /* istanbul ignore next */ []));
    toastTimer;
    toggleMenu() {
        this.menuOpen.update((open) => !open);
    }
    notify(message) {
        this.toast.set(message);
        if (this.toastTimer) {
            clearTimeout(this.toastTimer);
        }
        this.toastTimer = setTimeout(() => this.toast.set(''), 2600);
    }
    static ɵfac = function App_Factory(__ngFactoryType__) { return new (__ngFactoryType__ || App)(); };
    static ɵcmp = /*@__PURE__*/ i0.ɵɵdefineComponent({ type: App, selectors: [["app-root"]], decls: 98, vars: 4, consts: [[1, "app-shell"], [1, "topbar"], ["type", "button", "aria-label", "Open menu", 1, "icon-button", "menu-button", 3, "click"], ["aria-hidden", "true", 1, "menu-glyph"], ["href", "/", "aria-label", "Landmark Elevator home", 1, "brand"], ["aria-hidden", "true", 1, "brand-mark"], ["viewBox", "0 0 34 34", "role", "img"], ["d", "M7 27V7h8v20M19 27V7h8v20M4 27h26M4 11h26"], ["d", "M11 15h1m-1 4h1m-1 4h1m11-8h1m-1 4h1m-1 4h1"], [1, "brand-copy"], ["type", "button", "aria-label", "Notifications", 1, "icon-button", "notification-button", 3, "click"], ["viewBox", "0 0 24 24", "aria-hidden", "true", 1, "bell-icon"], ["d", "M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"], ["aria-label", "Main menu", 1, "menu-panel"], [1, "dashboard"], [1, "welcome"], [1, "eyebrow"], ["aria-hidden", "true"], [1, "welcome-copy"], ["aria-label", "Elevator overview", 1, "metric-grid"], [1, "metric-card"], [1, "content-section", "quick-section"], [1, "section-heading"], ["type", "button", 1, "text-button", 3, "click"], [1, "action-grid"], ["type", "button", 1, "action-button"], [1, "content-section", "service-section"], [1, "service-list"], [1, "service-row"], [1, "content-section", "expiring-section"], [1, "expiring-list"], [1, "contract-row"], ["aria-label", "Bottom navigation", 1, "bottom-nav"], ["type", "button", 1, "nav-item", "active", 3, "click"], ["type", "button", 1, "nav-item", 3, "click"], ["role", "status", 1, "toast"], ["type", "button", 3, "click"], ["aria-hidden", "true", 1, "metric-icon"], [1, "metric-content"], ["aria-hidden", "true", 1, "metric-trend"], ["type", "button", 1, "action-button", 3, "click"], ["aria-hidden", "true", 1, "action-icon"], ["aria-hidden", "true", 1, "building-icon"], [1, "service-info"], [1, "priority"], ["aria-hidden", "true", 1, "row-arrow"], ["aria-hidden", "true", 1, "contract-icon"], [1, "bullet"], [1, "days-left"]], template: function App_Template(rf, ctx) { if (rf & 1) {
            i0.ɵɵelementStart(0, "div", 0)(1, "header", 1)(2, "button", 2);
            i0.ɵɵlistener("click", function App_Template_button_click_2_listener() { return ctx.toggleMenu(); });
            i0.ɵɵelementStart(3, "span", 3);
            i0.ɵɵtext(4, "\u2630");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(5, "a", 4)(6, "span", 5);
            i0.ɵɵnamespaceSVG();
            i0.ɵɵelementStart(7, "svg", 6);
            i0.ɵɵelement(8, "path", 7)(9, "path", 8);
            i0.ɵɵelementEnd()();
            i0.ɵɵnamespaceHTML();
            i0.ɵɵelementStart(10, "span", 9)(11, "strong");
            i0.ɵɵtext(12, "LANDMARK ELEVATOR");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(13, "small");
            i0.ɵɵtext(14, "MAINTENANCE SYSTEMS");
            i0.ɵɵelementEnd()()();
            i0.ɵɵelementStart(15, "button", 10);
            i0.ɵɵlistener("click", function App_Template_button_click_15_listener() { return ctx.notify("You\u2019re all caught up!"); });
            i0.ɵɵnamespaceSVG();
            i0.ɵɵelementStart(16, "svg", 11);
            i0.ɵɵelement(17, "path", 12);
            i0.ɵɵelementEnd();
            i0.ɵɵnamespaceHTML();
            i0.ɵɵelement(18, "i");
            i0.ɵɵelementEnd()();
            i0.ɵɵconditionalCreate(19, App_Conditional_19_Template, 9, 0, "nav", 13);
            i0.ɵɵelementStart(20, "main", 14)(21, "section", 15)(22, "p", 16);
            i0.ɵɵtext(23, "ELEVATOR OPERATIONS");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(24, "h1");
            i0.ɵɵtext(25, "Good Morning, Admin ");
            i0.ɵɵelementStart(26, "span", 17);
            i0.ɵɵtext(27, "\uD83D\uDC4B");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(28, "p", 18);
            i0.ɵɵtext(29, "Here\u2019s what\u2019s happening with your elevators today.");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(30, "section", 19);
            i0.ɵɵrepeaterCreate(31, App_For_32_Template, 12, 8, "article", 20, _forTrack0);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(33, "section", 21)(34, "div", 22)(35, "div")(36, "h2");
            i0.ɵɵtext(37, "Quick Actions");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(38, "p");
            i0.ɵɵtext(39, "Get things done faster");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(40, "button", 23);
            i0.ɵɵlistener("click", function App_Template_button_click_40_listener() { return ctx.notify("All actions are shown below"); });
            i0.ɵɵtext(41, "View All ");
            i0.ɵɵelementStart(42, "span", 17);
            i0.ɵɵtext(43, "\u203A");
            i0.ɵɵelementEnd()()();
            i0.ɵɵelementStart(44, "div", 24);
            i0.ɵɵrepeaterCreate(45, App_For_46_Template, 5, 4, "button", 25, _forTrack0);
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(47, "section", 26)(48, "div", 22)(49, "div")(50, "h2");
            i0.ɵɵtext(51, "Today\u2019s Service");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(52, "p");
            i0.ɵɵtext(53, "Upcoming visits and inspections");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(54, "button", 23);
            i0.ɵɵlistener("click", function App_Template_button_click_54_listener() { return ctx.showAllService.update(value => !value); });
            i0.ɵɵtext(55);
            i0.ɵɵelementStart(56, "span", 17);
            i0.ɵɵtext(57, "\u203A");
            i0.ɵɵelementEnd()()();
            i0.ɵɵelementStart(58, "div", 27);
            i0.ɵɵrepeaterCreate(59, App_For_60_Template, 12, 5, "article", 28, _forTrack1);
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(61, "section", 29)(62, "div", 22)(63, "div")(64, "h2");
            i0.ɵɵtext(65, "AMC Expiring Soon");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(66, "p");
            i0.ɵɵtext(67, "Contracts that need your attention");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(68, "button", 23);
            i0.ɵɵlistener("click", function App_Template_button_click_68_listener() { return ctx.showAllExpiring.update(value => !value); });
            i0.ɵɵtext(69);
            i0.ɵɵelementStart(70, "span", 17);
            i0.ɵɵtext(71, "\u203A");
            i0.ɵɵelementEnd()()();
            i0.ɵɵelementStart(72, "div", 30);
            i0.ɵɵrepeaterCreate(73, App_For_74_Template, 13, 6, "article", 31, _forTrack1);
            i0.ɵɵelementEnd()()();
            i0.ɵɵelementStart(75, "nav", 32)(76, "button", 33);
            i0.ɵɵlistener("click", function App_Template_button_click_76_listener() { return ctx.notify("You\u2019re on the dashboard"); });
            i0.ɵɵelementStart(77, "span", 17);
            i0.ɵɵtext(78, "\u2302");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(79, "small");
            i0.ɵɵtext(80, "Home");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(81, "button", 34);
            i0.ɵɵlistener("click", function App_Template_button_click_81_listener() { return ctx.notify("Elevators selected"); });
            i0.ɵɵelementStart(82, "span", 17);
            i0.ɵɵtext(83, "\u25A5");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(84, "small");
            i0.ɵɵtext(85, "Elevators");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(86, "button", 34);
            i0.ɵɵlistener("click", function App_Template_button_click_86_listener() { return ctx.notify("Service calls selected"); });
            i0.ɵɵelementStart(87, "span", 17);
            i0.ɵɵtext(88, "\u2667");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(89, "small");
            i0.ɵɵtext(90, "Service");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(91, "button", 34);
            i0.ɵɵlistener("click", function App_Template_button_click_91_listener() { return ctx.notify("Profile selected"); });
            i0.ɵɵelementStart(92, "span", 17);
            i0.ɵɵtext(93, "\u25C9");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(94, "small");
            i0.ɵɵtext(95, "Profile");
            i0.ɵɵelementEnd()()();
            i0.ɵɵconditionalCreate(96, App_Conditional_96_Template, 2, 1, "div", 35);
            i0.ɵɵelementEnd();
            i0.ɵɵelement(97, "router-outlet");
        } if (rf & 2) {
            i0.ɵɵadvance(19);
            i0.ɵɵconditional(ctx.menuOpen() ? 19 : -1);
            i0.ɵɵadvance(12);
            i0.ɵɵrepeater(ctx.metrics);
            i0.ɵɵadvance(14);
            i0.ɵɵrepeater(ctx.actions);
            i0.ɵɵadvance(10);
            i0.ɵɵtextInterpolate1(" ", ctx.showAllService() ? "Show Less" : "View All", " ");
            i0.ɵɵadvance(4);
            i0.ɵɵrepeater(ctx.visibleServices());
            i0.ɵɵadvance(10);
            i0.ɵɵtextInterpolate1(" ", ctx.showAllExpiring() ? "Show Less" : "View All", " ");
            i0.ɵɵadvance(4);
            i0.ɵɵrepeater(ctx.visibleContracts());
            i0.ɵɵadvance(23);
            i0.ɵɵconditional(ctx.toast() ? 96 : -1);
        } }, dependencies: [RouterOutlet], styles: ["[_nghost-%COMP%] {\r\n  display: block;\r\n  min-height: 100vh;\r\n}\r\n\r\n.app-shell[_ngcontent-%COMP%] {\r\n  position: relative;\r\n  width: min(100%, 480px);\r\n  min-height: 100vh;\r\n  margin: 0 auto;\r\n  padding-bottom: 78px;\r\n  overflow: hidden;\r\n  background: #f8faff;\r\n  box-shadow: 0 0 44px rgb(23 41 76 / 8%);\r\n}\r\n\r\n.topbar[_ngcontent-%COMP%] {\r\n  position: relative;\r\n  z-index: 3;\r\n  display: flex;\r\n  height: 67px;\r\n  align-items: center;\r\n  justify-content: space-between;\r\n  padding: 0 17px;\r\n  border-bottom: 1px solid #edf0f6;\r\n  background: rgb(255 255 255 / 96%);\r\n}\r\n\r\n.icon-button[_ngcontent-%COMP%] {\r\n  display: grid;\r\n  width: 34px;\r\n  height: 38px;\r\n  place-items: center;\r\n  padding: 0;\r\n  border: 0;\r\n  color: #39455a;\r\n  background: transparent;\r\n  cursor: pointer;\r\n}\r\n\r\n.menu-glyph[_ngcontent-%COMP%] {\r\n  font-size: 19px;\r\n  line-height: 1;\r\n}\r\n\r\n.brand[_ngcontent-%COMP%] {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 7px;\r\n  color: #1e2b43;\r\n  text-decoration: none;\r\n}\r\n\r\n.brand-mark[_ngcontent-%COMP%] {\r\n  display: grid;\r\n  width: 31px;\r\n  height: 34px;\r\n  place-items: center;\r\n  color: #173d89;\r\n}\r\n\r\n.brand-mark[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%] {\r\n  width: 30px;\r\n  fill: none;\r\n  stroke: currentColor;\r\n  stroke-linecap: round;\r\n  stroke-linejoin: round;\r\n  stroke-width: 1.8;\r\n}\r\n\r\n.brand-copy[_ngcontent-%COMP%] {\r\n  display: flex;\r\n  flex-direction: column;\r\n  gap: 1px;\r\n}\r\n\r\n.brand-copy[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%] {\r\n  font-size: 11px;\r\n  font-weight: 850;\r\n  letter-spacing: 0.045em;\r\n  line-height: 1.1;\r\n}\r\n\r\n.brand-copy[_ngcontent-%COMP%]   small[_ngcontent-%COMP%] {\r\n  color: #bf8b28;\r\n  font-size: 6.5px;\r\n  font-weight: 800;\r\n  letter-spacing: 0.21em;\r\n}\r\n\r\n.notification-button[_ngcontent-%COMP%] {\r\n  position: relative;\r\n}\r\n\r\n.bell-icon[_ngcontent-%COMP%] {\r\n  width: 19px;\r\n  fill: none;\r\n  stroke: currentColor;\r\n  stroke-linecap: round;\r\n  stroke-linejoin: round;\r\n  stroke-width: 1.8;\r\n}\r\n\r\n.notification-button[_ngcontent-%COMP%]   i[_ngcontent-%COMP%] {\r\n  position: absolute;\r\n  top: 8px;\r\n  right: 7px;\r\n  width: 6px;\r\n  height: 6px;\r\n  border: 1.5px solid #fff;\r\n  border-radius: 50%;\r\n  background: #e95358;\r\n}\r\n\r\n.menu-panel[_ngcontent-%COMP%] {\r\n  position: absolute;\r\n  z-index: 5;\r\n  top: 59px;\r\n  left: 12px;\r\n  display: grid;\r\n  width: 190px;\r\n  padding: 7px;\r\n  border: 1px solid #e8edf5;\r\n  border-radius: 12px;\r\n  background: #fff;\r\n  box-shadow: 0 12px 30px rgb(20 37 71 / 14%);\r\n}\r\n\r\n.menu-panel[_ngcontent-%COMP%]   button[_ngcontent-%COMP%] {\r\n  padding: 11px 10px;\r\n  border: 0;\r\n  border-radius: 7px;\r\n  color: #344158;\r\n  background: transparent;\r\n  text-align: left;\r\n  font-size: 13px;\r\n  cursor: pointer;\r\n}\r\n\r\n.menu-panel[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]:hover {\r\n  color: #214da0;\r\n  background: #f2f6ff;\r\n}\r\n\r\n.dashboard[_ngcontent-%COMP%] {\r\n  padding: 18px 17px 22px;\r\n}\r\n\r\n.welcome[_ngcontent-%COMP%] {\r\n  margin: 0 1px 19px;\r\n}\r\n\r\n.eyebrow[_ngcontent-%COMP%] {\r\n  margin: 0 0 7px;\r\n  color: #8994a7;\r\n  font-size: 8px;\r\n  font-weight: 750;\r\n  letter-spacing: 0.11em;\r\n}\r\n\r\n.welcome[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%] {\r\n  margin: 0;\r\n  color: #17243c;\r\n  font-size: 19px;\r\n  font-weight: 760;\r\n  letter-spacing: -0.035em;\r\n}\r\n\r\n.welcome[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%]   span[_ngcontent-%COMP%] {\r\n  display: inline-block;\r\n  margin-left: 2px;\r\n  font-size: 17px;\r\n}\r\n\r\n.welcome-copy[_ngcontent-%COMP%] {\r\n  margin: 5px 0 0;\r\n  color: #7d889b;\r\n  font-size: 10px;\r\n}\r\n\r\n.metric-grid[_ngcontent-%COMP%] {\r\n  display: grid;\r\n  grid-template-columns: repeat(2, minmax(0, 1fr));\r\n  gap: 9px;\r\n}\r\n\r\n.metric-card[_ngcontent-%COMP%] {\r\n  position: relative;\r\n  display: flex;\r\n  min-height: 77px;\r\n  align-items: flex-start;\r\n  gap: 9px;\r\n  padding: 11px 10px;\r\n  border: 1px solid #edf0f6;\r\n  border-radius: 11px;\r\n  background: #fff;\r\n  box-shadow: 0 2px 7px rgb(33 52 87 / 3%);\r\n}\r\n\r\n.metric-icon[_ngcontent-%COMP%] {\r\n  display: grid;\r\n  flex: 0 0 32px;\r\n  width: 32px;\r\n  height: 32px;\r\n  place-items: center;\r\n  border-radius: 8px;\r\n  color: #fff;\r\n  font-size: 18px;\r\n  font-weight: 700;\r\n}\r\n\r\n.metric-content[_ngcontent-%COMP%] {\r\n  min-width: 0;\r\n}\r\n\r\n.metric-content[_ngcontent-%COMP%]   p[_ngcontent-%COMP%] {\r\n  overflow: hidden;\r\n  margin: 1px 0 3px;\r\n  color: #69758a;\r\n  font-size: 8px;\r\n  font-weight: 600;\r\n  text-overflow: ellipsis;\r\n  white-space: nowrap;\r\n}\r\n\r\n.metric-content[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%] {\r\n  display: block;\r\n  color: #17243c;\r\n  font-size: 17px;\r\n  font-weight: 770;\r\n  line-height: 1.05;\r\n}\r\n\r\n.metric-content[_ngcontent-%COMP%]   small[_ngcontent-%COMP%] {\r\n  display: block;\r\n  margin-top: 3px;\r\n  font-size: 7px;\r\n  font-weight: 600;\r\n  white-space: nowrap;\r\n}\r\n\r\n.metric-trend[_ngcontent-%COMP%] {\r\n  position: absolute;\r\n  top: 9px;\r\n  right: 10px;\r\n  color: #bac3d1;\r\n  font-size: 11px;\r\n}\r\n\r\n.blue[_ngcontent-%COMP%] {\r\n  color: #fff;\r\n  background: #244a9d;\r\n}\r\n\r\n.orange[_ngcontent-%COMP%] {\r\n  color: #fff;\r\n  background: #f08b24;\r\n}\r\n\r\n.purple[_ngcontent-%COMP%] {\r\n  color: #fff;\r\n  background: #7445bc;\r\n}\r\n\r\n.green[_ngcontent-%COMP%] {\r\n  color: #fff;\r\n  background: #1c9c71;\r\n}\r\n\r\n.red[_ngcontent-%COMP%] {\r\n  color: #fff;\r\n  background: #e34f58;\r\n}\r\n\r\n.navy[_ngcontent-%COMP%] {\r\n  color: #fff;\r\n  background: #273e75;\r\n}\r\n\r\n.metric-content[_ngcontent-%COMP%]   small.muted[_ngcontent-%COMP%] {\r\n  color: #99a2b2;\r\n}\r\n\r\n.metric-content[_ngcontent-%COMP%]   small.positive[_ngcontent-%COMP%] {\r\n  color: #1b9a6c;\r\n}\r\n\r\n.metric-content[_ngcontent-%COMP%]   small.negative[_ngcontent-%COMP%] {\r\n  color: #e05c61;\r\n}\r\n\r\n.metric-content[_ngcontent-%COMP%]   small.warning[_ngcontent-%COMP%] {\r\n  color: #db9a31;\r\n}\r\n\r\n.content-section[_ngcontent-%COMP%] {\r\n  margin-top: 23px;\r\n}\r\n\r\n.section-heading[_ngcontent-%COMP%] {\r\n  display: flex;\r\n  align-items: center;\r\n  justify-content: space-between;\r\n  margin: 0 1px 11px;\r\n}\r\n\r\n.section-heading[_ngcontent-%COMP%]   h2[_ngcontent-%COMP%] {\r\n  margin: 0;\r\n  color: #1b2840;\r\n  font-size: 13px;\r\n  font-weight: 760;\r\n  letter-spacing: -0.015em;\r\n}\r\n\r\n.section-heading[_ngcontent-%COMP%]   p[_ngcontent-%COMP%] {\r\n  margin: 3px 0 0;\r\n  color: #9aa3b2;\r\n  font-size: 8px;\r\n}\r\n\r\n.text-button[_ngcontent-%COMP%] {\r\n  padding: 5px 0 5px 8px;\r\n  border: 0;\r\n  color: #244a9d;\r\n  background: transparent;\r\n  font-size: 9px;\r\n  font-weight: 700;\r\n  cursor: pointer;\r\n}\r\n\r\n.text-button[_ngcontent-%COMP%]   span[_ngcontent-%COMP%] {\r\n  margin-left: 2px;\r\n  font-size: 15px;\r\n  vertical-align: -1px;\r\n}\r\n\r\n.action-grid[_ngcontent-%COMP%] {\r\n  display: grid;\r\n  grid-template-columns: repeat(4, minmax(0, 1fr));\r\n  gap: 7px;\r\n}\r\n\r\n.action-button[_ngcontent-%COMP%] {\r\n  display: flex;\r\n  min-width: 0;\r\n  min-height: 76px;\r\n  flex-direction: column;\r\n  align-items: center;\r\n  justify-content: center;\r\n  gap: 7px;\r\n  padding: 8px 3px;\r\n  border: 1px solid #edf0f6;\r\n  border-radius: 10px;\r\n  color: #445168;\r\n  background: #fff;\r\n  font-size: 7px;\r\n  font-weight: 650;\r\n  text-align: center;\r\n  cursor: pointer;\r\n  transition:\r\n    transform 140ms ease,\r\n    box-shadow 140ms ease;\r\n}\r\n\r\n.action-button[_ngcontent-%COMP%]:hover {\r\n  transform: translateY(-2px);\r\n  box-shadow: 0 5px 12px rgb(33 52 87 / 8%);\r\n}\r\n\r\n.action-icon[_ngcontent-%COMP%] {\r\n  display: grid;\r\n  width: 30px;\r\n  height: 30px;\r\n  place-items: center;\r\n  border-radius: 8px;\r\n  font-size: 17px;\r\n}\r\n\r\n.action-icon.blue[_ngcontent-%COMP%] {\r\n  color: #244a9d;\r\n  background: #edf2ff;\r\n}\r\n\r\n.action-icon.orange[_ngcontent-%COMP%] {\r\n  color: #e27e1e;\r\n  background: #fff3e5;\r\n}\r\n\r\n.action-icon.green[_ngcontent-%COMP%] {\r\n  color: #168c64;\r\n  background: #e8f7f1;\r\n}\r\n\r\n.action-icon.purple[_ngcontent-%COMP%] {\r\n  color: #7445bc;\r\n  background: #f2ebff;\r\n}\r\n\r\n.service-list[_ngcontent-%COMP%], \r\n.expiring-list[_ngcontent-%COMP%] {\r\n  overflow: hidden;\r\n  border: 1px solid #edf0f6;\r\n  border-radius: 11px;\r\n  background: #fff;\r\n}\r\n\r\n.service-row[_ngcontent-%COMP%], \r\n.contract-row[_ngcontent-%COMP%] {\r\n  display: flex;\r\n  min-height: 58px;\r\n  align-items: center;\r\n  gap: 9px;\r\n  padding: 9px 10px;\r\n}\r\n\r\n.service-row[_ngcontent-%COMP%]    + .service-row[_ngcontent-%COMP%], \r\n.contract-row[_ngcontent-%COMP%]    + .contract-row[_ngcontent-%COMP%] {\r\n  border-top: 1px solid #f0f2f6;\r\n}\r\n\r\n.building-icon[_ngcontent-%COMP%], \r\n.contract-icon[_ngcontent-%COMP%] {\r\n  display: grid;\r\n  flex: 0 0 29px;\r\n  width: 29px;\r\n  height: 29px;\r\n  place-items: center;\r\n  border-radius: 8px;\r\n  color: #3562b1;\r\n  background: #eff4ff;\r\n  font-size: 19px;\r\n}\r\n\r\n.service-info[_ngcontent-%COMP%] {\r\n  display: flex;\r\n  min-width: 0;\r\n  flex: 1;\r\n  flex-direction: column;\r\n  gap: 3px;\r\n}\r\n\r\n.service-info[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%] {\r\n  overflow: hidden;\r\n  color: #344158;\r\n  font-size: 9px;\r\n  font-weight: 700;\r\n  text-overflow: ellipsis;\r\n  white-space: nowrap;\r\n}\r\n\r\n.service-info[_ngcontent-%COMP%]   small[_ngcontent-%COMP%] {\r\n  color: #929bad;\r\n  font-size: 7px;\r\n}\r\n\r\n.priority[_ngcontent-%COMP%] {\r\n  padding: 4px 6px;\r\n  border-radius: 5px;\r\n  font-size: 7px;\r\n  font-weight: 700;\r\n}\r\n\r\n.priority.high[_ngcontent-%COMP%] {\r\n  color: #db4d52;\r\n  background: #fff0f0;\r\n}\r\n\r\n.priority.medium[_ngcontent-%COMP%] {\r\n  color: #d78a23;\r\n  background: #fff6e8;\r\n}\r\n\r\n.priority.low[_ngcontent-%COMP%] {\r\n  color: #218b68;\r\n  background: #eaf7f1;\r\n}\r\n\r\n.row-arrow[_ngcontent-%COMP%] {\r\n  color: #b2bbc8;\r\n  font-size: 19px;\r\n  line-height: 1;\r\n}\r\n\r\n.expiring-section[_ngcontent-%COMP%] {\r\n  margin-top: 21px;\r\n}\r\n\r\n.contract-icon[_ngcontent-%COMP%] {\r\n  color: #1a956d;\r\n  background: #eaf7f1;\r\n  font-size: 18px;\r\n}\r\n\r\n.days-left[_ngcontent-%COMP%] {\r\n  flex: 0 0 auto;\r\n  font-size: 8px;\r\n  font-weight: 700;\r\n}\r\n\r\n.days-left.urgent[_ngcontent-%COMP%] {\r\n  color: #dc575d;\r\n}\r\n\r\n.days-left.soon[_ngcontent-%COMP%] {\r\n  color: #d98e2a;\r\n}\r\n\r\n.days-left.normal[_ngcontent-%COMP%] {\r\n  color: #338c6b;\r\n}\r\n\r\n.bullet[_ngcontent-%COMP%] {\r\n  padding: 0 2px;\r\n}\r\n\r\n.bottom-nav[_ngcontent-%COMP%] {\r\n  position: fixed;\r\n  z-index: 2;\r\n  bottom: 0;\r\n  left: 50%;\r\n  display: flex;\r\n  width: min(100%, 480px);\r\n  height: 67px;\r\n  align-items: center;\r\n  justify-content: space-around;\r\n  padding: 5px 10px max(5px, env(safe-area-inset-bottom));\r\n  border-top: 1px solid #edf0f6;\r\n  background: rgb(255 255 255 / 97%);\r\n  transform: translateX(-50%);\r\n}\r\n\r\n.nav-item[_ngcontent-%COMP%] {\r\n  display: flex;\r\n  min-width: 55px;\r\n  flex-direction: column;\r\n  align-items: center;\r\n  gap: 3px;\r\n  padding: 4px 8px;\r\n  border: 0;\r\n  color: #9ba4b3;\r\n  background: transparent;\r\n  cursor: pointer;\r\n}\r\n\r\n.nav-item[_ngcontent-%COMP%]   span[_ngcontent-%COMP%] {\r\n  font-size: 18px;\r\n  line-height: 1;\r\n}\r\n\r\n.nav-item[_ngcontent-%COMP%]   small[_ngcontent-%COMP%] {\r\n  font-size: 7px;\r\n  font-weight: 600;\r\n}\r\n\r\n.nav-item.active[_ngcontent-%COMP%] {\r\n  color: #244a9d;\r\n}\r\n\r\n.toast[_ngcontent-%COMP%] {\r\n  position: fixed;\r\n  z-index: 6;\r\n  bottom: 78px;\r\n  left: 50%;\r\n  max-width: calc(100vw - 36px);\r\n  padding: 11px 16px;\r\n  border-radius: 9px;\r\n  color: #fff;\r\n  background: #24344f;\r\n  box-shadow: 0 8px 22px rgb(15 29 54 / 20%);\r\n  font-size: 12px;\r\n  text-align: center;\r\n  transform: translateX(-50%);\r\n  animation: _ngcontent-%COMP%_toast-in 160ms ease-out;\r\n}\r\n\r\n@keyframes _ngcontent-%COMP%_toast-in {\r\n  from {\r\n    opacity: 0;\r\n    transform: translate(-50%, 6px);\r\n  }\r\n\r\n  to {\r\n    opacity: 1;\r\n    transform: translate(-50%, 0);\r\n  }\r\n}\r\n\r\n@media (min-width: 600px) {\r\n  .app-shell[_ngcontent-%COMP%] {\r\n    min-height: 100vh;\r\n    margin: 22px auto;\r\n    border: 1px solid #e9edf5;\r\n    border-radius: 20px;\r\n  }\r\n\r\n  .bottom-nav[_ngcontent-%COMP%] {\r\n    bottom: 22px;\r\n    border-right: 1px solid #edf0f6;\r\n    border-bottom: 1px solid #edf0f6;\r\n    border-left: 1px solid #edf0f6;\r\n    border-radius: 0 0 20px 20px;\r\n  }\r\n}"] });
}
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassMetadata(App, [{
        type: Component,
        args: [{ imports: [RouterOutlet], selector: 'app-root', template: "<div class=\"app-shell\">\r\n  <header class=\"topbar\">\r\n    <button class=\"icon-button menu-button\" type=\"button\" aria-label=\"Open menu\" (click)=\"toggleMenu()\">\r\n      <span class=\"menu-glyph\" aria-hidden=\"true\">\u2630</span>\r\n    </button>\r\n\r\n    <a class=\"brand\" href=\"/\" aria-label=\"Landmark Elevator home\">\r\n      <span class=\"brand-mark\" aria-hidden=\"true\">\r\n        <svg viewBox=\"0 0 34 34\" role=\"img\">\r\n          <path d=\"M7 27V7h8v20M19 27V7h8v20M4 27h26M4 11h26\" />\r\n          <path d=\"M11 15h1m-1 4h1m-1 4h1m11-8h1m-1 4h1m-1 4h1\" />\r\n        </svg>\r\n      </span>\r\n      <span class=\"brand-copy\">\r\n        <strong>LANDMARK ELEVATOR</strong>\r\n        <small>MAINTENANCE SYSTEMS</small>\r\n      </span>\r\n    </a>\r\n\r\n    <button class=\"icon-button notification-button\" type=\"button\" aria-label=\"Notifications\" (click)=\"notify('You\u2019re all caught up!')\">\r\n      <svg class=\"bell-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\">\r\n        <path d=\"M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4\" />\r\n      </svg>\r\n      <i></i>\r\n    </button>\r\n  </header>\r\n\r\n  @if (menuOpen()) {\r\n    <nav class=\"menu-panel\" aria-label=\"Main menu\">\r\n      <button type=\"button\" (click)=\"notify('Dashboard selected')\">Dashboard</button>\r\n      <button type=\"button\" (click)=\"notify('Elevator list selected')\">Elevators</button>\r\n      <button type=\"button\" (click)=\"notify('Service calls selected')\">Service calls</button>\r\n      <button type=\"button\" (click)=\"notify('AMC contracts selected')\">AMC contracts</button>\r\n    </nav>\r\n  }\r\n\r\n  <main class=\"dashboard\">\r\n    <section class=\"welcome\">\r\n      <p class=\"eyebrow\">ELEVATOR OPERATIONS</p>\r\n      <h1>Good Morning, Admin <span aria-hidden=\"true\">\uD83D\uDC4B</span></h1>\r\n      <p class=\"welcome-copy\">Here\u2019s what\u2019s happening with your elevators today.</p>\r\n    </section>\r\n\r\n    <section class=\"metric-grid\" aria-label=\"Elevator overview\">\r\n      @for (metric of metrics; track metric.label) {\r\n        <article class=\"metric-card\">\r\n          <span class=\"metric-icon\" [class]=\"metric.color\" aria-hidden=\"true\">{{ metric.icon }}</span>\r\n          <div class=\"metric-content\">\r\n            <p>{{ metric.label }}</p>\r\n            <strong>{{ metric.value }}</strong>\r\n            <small [class]=\"metric.noteColor\">{{ metric.note }}</small>\r\n          </div>\r\n          <span class=\"metric-trend\" aria-hidden=\"true\">\u2197</span>\r\n        </article>\r\n      }\r\n    </section>\r\n\r\n    <section class=\"content-section quick-section\">\r\n      <div class=\"section-heading\">\r\n        <div>\r\n          <h2>Quick Actions</h2>\r\n          <p>Get things done faster</p>\r\n        </div>\r\n        <button class=\"text-button\" type=\"button\" (click)=\"notify('All actions are shown below')\">View All <span aria-hidden=\"true\">\u203A</span></button>\r\n      </div>\r\n\r\n      <div class=\"action-grid\">\r\n        @for (action of actions; track action.label) {\r\n          <button class=\"action-button\" type=\"button\" (click)=\"notify(action.message)\">\r\n            <span class=\"action-icon\" [class]=\"action.color\" aria-hidden=\"true\">{{ action.icon }}</span>\r\n            <span>{{ action.label }}</span>\r\n          </button>\r\n        }\r\n      </div>\r\n    </section>\r\n\r\n    <section class=\"content-section service-section\">\r\n      <div class=\"section-heading\">\r\n        <div>\r\n          <h2>Today\u2019s Service</h2>\r\n          <p>Upcoming visits and inspections</p>\r\n        </div>\r\n        <button class=\"text-button\" type=\"button\" (click)=\"showAllService.update(value => !value)\">\r\n          {{ showAllService() ? 'Show Less' : 'View All' }} <span aria-hidden=\"true\">\u203A</span>\r\n        </button>\r\n      </div>\r\n\r\n      <div class=\"service-list\">\r\n        @for (service of visibleServices(); track service.building) {\r\n          <article class=\"service-row\">\r\n            <span class=\"building-icon\" aria-hidden=\"true\">\u2302</span>\r\n            <div class=\"service-info\">\r\n              <strong>{{ service.building }}</strong>\r\n              <small>{{ service.details }}</small>\r\n            </div>\r\n            <span class=\"priority\" [class]=\"service.priorityClass\">{{ service.priority }}</span>\r\n            <span class=\"row-arrow\" aria-hidden=\"true\">\u203A</span>\r\n          </article>\r\n        }\r\n      </div>\r\n    </section>\r\n\r\n    <section class=\"content-section expiring-section\">\r\n      <div class=\"section-heading\">\r\n        <div>\r\n          <h2>AMC Expiring Soon</h2>\r\n          <p>Contracts that need your attention</p>\r\n        </div>\r\n        <button class=\"text-button\" type=\"button\" (click)=\"showAllExpiring.update(value => !value)\">\r\n          {{ showAllExpiring() ? 'Show Less' : 'View All' }} <span aria-hidden=\"true\">\u203A</span>\r\n        </button>\r\n      </div>\r\n\r\n      <div class=\"expiring-list\">\r\n        @for (contract of visibleContracts(); track contract.building) {\r\n          <article class=\"contract-row\">\r\n            <span class=\"contract-icon\" aria-hidden=\"true\">\u25F7</span>\r\n            <div class=\"service-info\">\r\n              <strong>{{ contract.building }}</strong>\r\n              <small>{{ contract.lift }} <span class=\"bullet\">\u2022</span> {{ contract.date }}</small>\r\n            </div>\r\n            <span class=\"days-left\" [class]=\"contract.urgencyClass\">{{ contract.remaining }}</span>\r\n          </article>\r\n        }\r\n      </div>\r\n    </section>\r\n  </main>\r\n\r\n  <nav class=\"bottom-nav\" aria-label=\"Bottom navigation\">\r\n    <button class=\"nav-item active\" type=\"button\" (click)=\"notify('You\u2019re on the dashboard')\">\r\n      <span aria-hidden=\"true\">\u2302</span><small>Home</small>\r\n    </button>\r\n    <button class=\"nav-item\" type=\"button\" (click)=\"notify('Elevators selected')\">\r\n      <span aria-hidden=\"true\">\u25A5</span><small>Elevators</small>\r\n    </button>\r\n    <button class=\"nav-item\" type=\"button\" (click)=\"notify('Service calls selected')\">\r\n      <span aria-hidden=\"true\">\u2667</span><small>Service</small>\r\n    </button>\r\n    <button class=\"nav-item\" type=\"button\" (click)=\"notify('Profile selected')\">\r\n      <span aria-hidden=\"true\">\u25C9</span><small>Profile</small>\r\n    </button>\r\n  </nav>\r\n\r\n  @if (toast()) {\r\n    <div class=\"toast\" role=\"status\">{{ toast() }}</div>\r\n  }\r\n</div>\r\n\r\n<router-outlet />\r\n", styles: [":host {\r\n  display: block;\r\n  min-height: 100vh;\r\n}\r\n\r\n.app-shell {\r\n  position: relative;\r\n  width: min(100%, 480px);\r\n  min-height: 100vh;\r\n  margin: 0 auto;\r\n  padding-bottom: 78px;\r\n  overflow: hidden;\r\n  background: #f8faff;\r\n  box-shadow: 0 0 44px rgb(23 41 76 / 8%);\r\n}\r\n\r\n.topbar {\r\n  position: relative;\r\n  z-index: 3;\r\n  display: flex;\r\n  height: 67px;\r\n  align-items: center;\r\n  justify-content: space-between;\r\n  padding: 0 17px;\r\n  border-bottom: 1px solid #edf0f6;\r\n  background: rgb(255 255 255 / 96%);\r\n}\r\n\r\n.icon-button {\r\n  display: grid;\r\n  width: 34px;\r\n  height: 38px;\r\n  place-items: center;\r\n  padding: 0;\r\n  border: 0;\r\n  color: #39455a;\r\n  background: transparent;\r\n  cursor: pointer;\r\n}\r\n\r\n.menu-glyph {\r\n  font-size: 19px;\r\n  line-height: 1;\r\n}\r\n\r\n.brand {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 7px;\r\n  color: #1e2b43;\r\n  text-decoration: none;\r\n}\r\n\r\n.brand-mark {\r\n  display: grid;\r\n  width: 31px;\r\n  height: 34px;\r\n  place-items: center;\r\n  color: #173d89;\r\n}\r\n\r\n.brand-mark svg {\r\n  width: 30px;\r\n  fill: none;\r\n  stroke: currentColor;\r\n  stroke-linecap: round;\r\n  stroke-linejoin: round;\r\n  stroke-width: 1.8;\r\n}\r\n\r\n.brand-copy {\r\n  display: flex;\r\n  flex-direction: column;\r\n  gap: 1px;\r\n}\r\n\r\n.brand-copy strong {\r\n  font-size: 11px;\r\n  font-weight: 850;\r\n  letter-spacing: 0.045em;\r\n  line-height: 1.1;\r\n}\r\n\r\n.brand-copy small {\r\n  color: #bf8b28;\r\n  font-size: 6.5px;\r\n  font-weight: 800;\r\n  letter-spacing: 0.21em;\r\n}\r\n\r\n.notification-button {\r\n  position: relative;\r\n}\r\n\r\n.bell-icon {\r\n  width: 19px;\r\n  fill: none;\r\n  stroke: currentColor;\r\n  stroke-linecap: round;\r\n  stroke-linejoin: round;\r\n  stroke-width: 1.8;\r\n}\r\n\r\n.notification-button i {\r\n  position: absolute;\r\n  top: 8px;\r\n  right: 7px;\r\n  width: 6px;\r\n  height: 6px;\r\n  border: 1.5px solid #fff;\r\n  border-radius: 50%;\r\n  background: #e95358;\r\n}\r\n\r\n.menu-panel {\r\n  position: absolute;\r\n  z-index: 5;\r\n  top: 59px;\r\n  left: 12px;\r\n  display: grid;\r\n  width: 190px;\r\n  padding: 7px;\r\n  border: 1px solid #e8edf5;\r\n  border-radius: 12px;\r\n  background: #fff;\r\n  box-shadow: 0 12px 30px rgb(20 37 71 / 14%);\r\n}\r\n\r\n.menu-panel button {\r\n  padding: 11px 10px;\r\n  border: 0;\r\n  border-radius: 7px;\r\n  color: #344158;\r\n  background: transparent;\r\n  text-align: left;\r\n  font-size: 13px;\r\n  cursor: pointer;\r\n}\r\n\r\n.menu-panel button:hover {\r\n  color: #214da0;\r\n  background: #f2f6ff;\r\n}\r\n\r\n.dashboard {\r\n  padding: 18px 17px 22px;\r\n}\r\n\r\n.welcome {\r\n  margin: 0 1px 19px;\r\n}\r\n\r\n.eyebrow {\r\n  margin: 0 0 7px;\r\n  color: #8994a7;\r\n  font-size: 8px;\r\n  font-weight: 750;\r\n  letter-spacing: 0.11em;\r\n}\r\n\r\n.welcome h1 {\r\n  margin: 0;\r\n  color: #17243c;\r\n  font-size: 19px;\r\n  font-weight: 760;\r\n  letter-spacing: -0.035em;\r\n}\r\n\r\n.welcome h1 span {\r\n  display: inline-block;\r\n  margin-left: 2px;\r\n  font-size: 17px;\r\n}\r\n\r\n.welcome-copy {\r\n  margin: 5px 0 0;\r\n  color: #7d889b;\r\n  font-size: 10px;\r\n}\r\n\r\n.metric-grid {\r\n  display: grid;\r\n  grid-template-columns: repeat(2, minmax(0, 1fr));\r\n  gap: 9px;\r\n}\r\n\r\n.metric-card {\r\n  position: relative;\r\n  display: flex;\r\n  min-height: 77px;\r\n  align-items: flex-start;\r\n  gap: 9px;\r\n  padding: 11px 10px;\r\n  border: 1px solid #edf0f6;\r\n  border-radius: 11px;\r\n  background: #fff;\r\n  box-shadow: 0 2px 7px rgb(33 52 87 / 3%);\r\n}\r\n\r\n.metric-icon {\r\n  display: grid;\r\n  flex: 0 0 32px;\r\n  width: 32px;\r\n  height: 32px;\r\n  place-items: center;\r\n  border-radius: 8px;\r\n  color: #fff;\r\n  font-size: 18px;\r\n  font-weight: 700;\r\n}\r\n\r\n.metric-content {\r\n  min-width: 0;\r\n}\r\n\r\n.metric-content p {\r\n  overflow: hidden;\r\n  margin: 1px 0 3px;\r\n  color: #69758a;\r\n  font-size: 8px;\r\n  font-weight: 600;\r\n  text-overflow: ellipsis;\r\n  white-space: nowrap;\r\n}\r\n\r\n.metric-content strong {\r\n  display: block;\r\n  color: #17243c;\r\n  font-size: 17px;\r\n  font-weight: 770;\r\n  line-height: 1.05;\r\n}\r\n\r\n.metric-content small {\r\n  display: block;\r\n  margin-top: 3px;\r\n  font-size: 7px;\r\n  font-weight: 600;\r\n  white-space: nowrap;\r\n}\r\n\r\n.metric-trend {\r\n  position: absolute;\r\n  top: 9px;\r\n  right: 10px;\r\n  color: #bac3d1;\r\n  font-size: 11px;\r\n}\r\n\r\n.blue {\r\n  color: #fff;\r\n  background: #244a9d;\r\n}\r\n\r\n.orange {\r\n  color: #fff;\r\n  background: #f08b24;\r\n}\r\n\r\n.purple {\r\n  color: #fff;\r\n  background: #7445bc;\r\n}\r\n\r\n.green {\r\n  color: #fff;\r\n  background: #1c9c71;\r\n}\r\n\r\n.red {\r\n  color: #fff;\r\n  background: #e34f58;\r\n}\r\n\r\n.navy {\r\n  color: #fff;\r\n  background: #273e75;\r\n}\r\n\r\n.metric-content small.muted {\r\n  color: #99a2b2;\r\n}\r\n\r\n.metric-content small.positive {\r\n  color: #1b9a6c;\r\n}\r\n\r\n.metric-content small.negative {\r\n  color: #e05c61;\r\n}\r\n\r\n.metric-content small.warning {\r\n  color: #db9a31;\r\n}\r\n\r\n.content-section {\r\n  margin-top: 23px;\r\n}\r\n\r\n.section-heading {\r\n  display: flex;\r\n  align-items: center;\r\n  justify-content: space-between;\r\n  margin: 0 1px 11px;\r\n}\r\n\r\n.section-heading h2 {\r\n  margin: 0;\r\n  color: #1b2840;\r\n  font-size: 13px;\r\n  font-weight: 760;\r\n  letter-spacing: -0.015em;\r\n}\r\n\r\n.section-heading p {\r\n  margin: 3px 0 0;\r\n  color: #9aa3b2;\r\n  font-size: 8px;\r\n}\r\n\r\n.text-button {\r\n  padding: 5px 0 5px 8px;\r\n  border: 0;\r\n  color: #244a9d;\r\n  background: transparent;\r\n  font-size: 9px;\r\n  font-weight: 700;\r\n  cursor: pointer;\r\n}\r\n\r\n.text-button span {\r\n  margin-left: 2px;\r\n  font-size: 15px;\r\n  vertical-align: -1px;\r\n}\r\n\r\n.action-grid {\r\n  display: grid;\r\n  grid-template-columns: repeat(4, minmax(0, 1fr));\r\n  gap: 7px;\r\n}\r\n\r\n.action-button {\r\n  display: flex;\r\n  min-width: 0;\r\n  min-height: 76px;\r\n  flex-direction: column;\r\n  align-items: center;\r\n  justify-content: center;\r\n  gap: 7px;\r\n  padding: 8px 3px;\r\n  border: 1px solid #edf0f6;\r\n  border-radius: 10px;\r\n  color: #445168;\r\n  background: #fff;\r\n  font-size: 7px;\r\n  font-weight: 650;\r\n  text-align: center;\r\n  cursor: pointer;\r\n  transition:\r\n    transform 140ms ease,\r\n    box-shadow 140ms ease;\r\n}\r\n\r\n.action-button:hover {\r\n  transform: translateY(-2px);\r\n  box-shadow: 0 5px 12px rgb(33 52 87 / 8%);\r\n}\r\n\r\n.action-icon {\r\n  display: grid;\r\n  width: 30px;\r\n  height: 30px;\r\n  place-items: center;\r\n  border-radius: 8px;\r\n  font-size: 17px;\r\n}\r\n\r\n.action-icon.blue {\r\n  color: #244a9d;\r\n  background: #edf2ff;\r\n}\r\n\r\n.action-icon.orange {\r\n  color: #e27e1e;\r\n  background: #fff3e5;\r\n}\r\n\r\n.action-icon.green {\r\n  color: #168c64;\r\n  background: #e8f7f1;\r\n}\r\n\r\n.action-icon.purple {\r\n  color: #7445bc;\r\n  background: #f2ebff;\r\n}\r\n\r\n.service-list,\r\n.expiring-list {\r\n  overflow: hidden;\r\n  border: 1px solid #edf0f6;\r\n  border-radius: 11px;\r\n  background: #fff;\r\n}\r\n\r\n.service-row,\r\n.contract-row {\r\n  display: flex;\r\n  min-height: 58px;\r\n  align-items: center;\r\n  gap: 9px;\r\n  padding: 9px 10px;\r\n}\r\n\r\n.service-row + .service-row,\r\n.contract-row + .contract-row {\r\n  border-top: 1px solid #f0f2f6;\r\n}\r\n\r\n.building-icon,\r\n.contract-icon {\r\n  display: grid;\r\n  flex: 0 0 29px;\r\n  width: 29px;\r\n  height: 29px;\r\n  place-items: center;\r\n  border-radius: 8px;\r\n  color: #3562b1;\r\n  background: #eff4ff;\r\n  font-size: 19px;\r\n}\r\n\r\n.service-info {\r\n  display: flex;\r\n  min-width: 0;\r\n  flex: 1;\r\n  flex-direction: column;\r\n  gap: 3px;\r\n}\r\n\r\n.service-info strong {\r\n  overflow: hidden;\r\n  color: #344158;\r\n  font-size: 9px;\r\n  font-weight: 700;\r\n  text-overflow: ellipsis;\r\n  white-space: nowrap;\r\n}\r\n\r\n.service-info small {\r\n  color: #929bad;\r\n  font-size: 7px;\r\n}\r\n\r\n.priority {\r\n  padding: 4px 6px;\r\n  border-radius: 5px;\r\n  font-size: 7px;\r\n  font-weight: 700;\r\n}\r\n\r\n.priority.high {\r\n  color: #db4d52;\r\n  background: #fff0f0;\r\n}\r\n\r\n.priority.medium {\r\n  color: #d78a23;\r\n  background: #fff6e8;\r\n}\r\n\r\n.priority.low {\r\n  color: #218b68;\r\n  background: #eaf7f1;\r\n}\r\n\r\n.row-arrow {\r\n  color: #b2bbc8;\r\n  font-size: 19px;\r\n  line-height: 1;\r\n}\r\n\r\n.expiring-section {\r\n  margin-top: 21px;\r\n}\r\n\r\n.contract-icon {\r\n  color: #1a956d;\r\n  background: #eaf7f1;\r\n  font-size: 18px;\r\n}\r\n\r\n.days-left {\r\n  flex: 0 0 auto;\r\n  font-size: 8px;\r\n  font-weight: 700;\r\n}\r\n\r\n.days-left.urgent {\r\n  color: #dc575d;\r\n}\r\n\r\n.days-left.soon {\r\n  color: #d98e2a;\r\n}\r\n\r\n.days-left.normal {\r\n  color: #338c6b;\r\n}\r\n\r\n.bullet {\r\n  padding: 0 2px;\r\n}\r\n\r\n.bottom-nav {\r\n  position: fixed;\r\n  z-index: 2;\r\n  bottom: 0;\r\n  left: 50%;\r\n  display: flex;\r\n  width: min(100%, 480px);\r\n  height: 67px;\r\n  align-items: center;\r\n  justify-content: space-around;\r\n  padding: 5px 10px max(5px, env(safe-area-inset-bottom));\r\n  border-top: 1px solid #edf0f6;\r\n  background: rgb(255 255 255 / 97%);\r\n  transform: translateX(-50%);\r\n}\r\n\r\n.nav-item {\r\n  display: flex;\r\n  min-width: 55px;\r\n  flex-direction: column;\r\n  align-items: center;\r\n  gap: 3px;\r\n  padding: 4px 8px;\r\n  border: 0;\r\n  color: #9ba4b3;\r\n  background: transparent;\r\n  cursor: pointer;\r\n}\r\n\r\n.nav-item span {\r\n  font-size: 18px;\r\n  line-height: 1;\r\n}\r\n\r\n.nav-item small {\r\n  font-size: 7px;\r\n  font-weight: 600;\r\n}\r\n\r\n.nav-item.active {\r\n  color: #244a9d;\r\n}\r\n\r\n.toast {\r\n  position: fixed;\r\n  z-index: 6;\r\n  bottom: 78px;\r\n  left: 50%;\r\n  max-width: calc(100vw - 36px);\r\n  padding: 11px 16px;\r\n  border-radius: 9px;\r\n  color: #fff;\r\n  background: #24344f;\r\n  box-shadow: 0 8px 22px rgb(15 29 54 / 20%);\r\n  font-size: 12px;\r\n  text-align: center;\r\n  transform: translateX(-50%);\r\n  animation: toast-in 160ms ease-out;\r\n}\r\n\r\n@keyframes toast-in {\r\n  from {\r\n    opacity: 0;\r\n    transform: translate(-50%, 6px);\r\n  }\r\n\r\n  to {\r\n    opacity: 1;\r\n    transform: translate(-50%, 0);\r\n  }\r\n}\r\n\r\n@media (min-width: 600px) {\r\n  .app-shell {\r\n    min-height: 100vh;\r\n    margin: 22px auto;\r\n    border: 1px solid #e9edf5;\r\n    border-radius: 20px;\r\n  }\r\n\r\n  .bottom-nav {\r\n    bottom: 22px;\r\n    border-right: 1px solid #edf0f6;\r\n    border-bottom: 1px solid #edf0f6;\r\n    border-left: 1px solid #edf0f6;\r\n    border-radius: 0 0 20px 20px;\r\n  }\r\n}"] }]
    }], null, null); })();
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassDebugInfo(App, { className: "App", filePath: "src/app/app.ts", lineNumber: 10 }); })();
