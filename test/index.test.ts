import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { observeElementSize } from '../src/index';

describe('observeElementSize', () => {
  let container: HTMLElement;
  let callback: any;

  beforeEach(() => {
    // 创建测试容器
    container = document.createElement('div');
    container.style.width = '100px';
    container.style.height = '50px';
    container.style.padding = '10px';
    container.style.border = '5px solid black';
    document.body.appendChild(container);

    // 创建模拟回调函数
    callback = vi.fn();
  });

  afterEach(() => {
    // 清理 DOM
    document.body.removeChild(container);
    vi.restoreAllMocks();
  });

  it('应该立即触发回调（immediate=true）', () => {
    observeElementSize(container, callback, { immediate: true });
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith({ width: 100, height: 50 });
  });

  it('不应该立即触发回调（immediate=false）', () => {
    observeElementSize(container, callback, { immediate: false });
    expect(callback).not.toHaveBeenCalled();
  });

  it('应该监听内容框尺寸变化（content-box）', async () => {
    const unobserve = observeElementSize(container, callback, {
      box: 'content-box',
      immediate: true
    });

    // 初始调用
    expect(callback).toHaveBeenCalledWith({ width: 80, height: 30 }); // 100-20, 50-20

    // 改变尺寸
    container.style.width = '150px';
    container.style.height = '75px';

    // 等待 ResizeObserver 触发
    await new Promise(resolve => setTimeout(resolve, 50));

    expect(callback).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenCalledWith({ width: 130, height: 55 }); // 150-20, 75-20

    unobserve();
  });

  it('应该监听边框框尺寸变化（border-box）', async () => {
    const unobserve = observeElementSize(container, callback, {
      box: 'border-box',
      immediate: true
    });

    // 初始调用
    expect(callback).toHaveBeenCalledWith({ width: 100, height: 50 });

    // 改变尺寸
    container.style.width = '150px';
    container.style.height = '75px';

    // 等待 ResizeObserver 触发
    await new Promise(resolve => setTimeout(resolve, 50));

    expect(callback).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenCalledWith({ width: 150, height: 75 });

    unobserve();
  });

  it('应该应用节流控制', async () => {
    const unobserve = observeElementSize(container, callback, {
      throttle: 100,
      immediate: true
    });

    // 初始调用
    expect(callback).toHaveBeenCalledTimes(1);

    // 快速多次改变尺寸
    container.style.width = '110px';
    await new Promise(resolve => setTimeout(resolve, 20));
    container.style.width = '120px';
    await new Promise(resolve => setTimeout(resolve, 20));
    container.style.width = '130px';
    await new Promise(resolve => setTimeout(resolve, 20));

    // 应该只触发一次（节流生效）
    expect(callback).toHaveBeenCalledTimes(2); // 初始 + 一次变化

    // 等待超过节流时间
    await new Promise(resolve => setTimeout(resolve, 150));
    container.style.width = '140px';
    await new Promise(resolve => setTimeout(resolve, 50));

    // 应该再次触发
    expect(callback).toHaveBeenCalledTimes(3);

    unobserve();
  });

  it('取消监听后应该停止触发回调', async () => {
    const unobserve = observeElementSize(container, callback, {
      immediate: true
    });

    // 初始调用
    expect(callback).toHaveBeenCalledTimes(1);

    // 取消监听
    unobserve();

    // 改变尺寸
    container.style.width = '150px';
    await new Promise(resolve => setTimeout(resolve, 50));

    // 不应该触发回调
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('当 ResizeObserver 不可用时应该使用降级方案', async () => {
    // 模拟 ResizeObserver 不可用环境
    const originalResizeObserver = global.ResizeObserver;
    // @ts-expect-error 故意移除 ResizeObserver
    delete global.ResizeObserver;

    const unobserve = observeElementSize(container, callback, {
      immediate: true
    });

    // 初始调用
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith({ width: 100, height: 50 });

    // 改变尺寸
    container.style.width = '150px';
    container.style.height = '75px';

    // 触发 resize 事件
    window.dispatchEvent(new Event('resize'));

    // 等待事件处理
    await new Promise(resolve => setTimeout(resolve, 50));

    expect(callback).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenCalledWith({ width: 150, height: 75 });

    // 恢复 ResizeObserver
    global.ResizeObserver = originalResizeObserver;
    unobserve();
  });

  it('当元素不是 HTMLElement 时应该抛出错误', () => {
    // @ts-expect-error 测试错误参数
    expect(() => observeElementSize(null, callback)).toThrow('First argument must be a valid HTMLElement');
    // @ts-expect-error 测试错误参数
    expect(() => observeElementSize('invalid', callback)).toThrow('First argument must be a valid HTMLElement');
  });

  it('当回调不是函数时应该抛出错误', () => {
    // @ts-expect-error 测试错误参数
    expect(() => observeElementSize(container, null)).toThrow('Callback must be a function');
    // @ts-expect-error 测试错误参数
    expect(() => observeElementSize(container, 'invalid')).toThrow('Callback must be a function');
  });

  it('应该正确处理元素从 DOM 中移除的情况', async () => {
    const unobserve = observeElementSize(container, callback, {
      immediate: true
    });

    // 初始调用
    expect(callback).toHaveBeenCalledTimes(1);

    // 从 DOM 中移除元素
    document.body.removeChild(container);

    // 改变尺寸（虽然元素已移除）
    container.style.width = '150px';

    // 等待可能的回调
    await new Promise(resolve => setTimeout(resolve, 50));

    // 不应该触发回调
    expect(callback).toHaveBeenCalledTimes(1);

    unobserve();
  });
});
