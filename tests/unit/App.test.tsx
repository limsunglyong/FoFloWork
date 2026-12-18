import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/app/App';

describe('App', () => {
  it('상단 바에 앱 이름과 버전을 표시한다', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'FoFloWork' })).toBeInTheDocument();
    expect(screen.getByTestId('app-version')).toHaveTextContent(/^v\d+\.\d+\.\d+$/);
  });

  it('편집기 3단 구성(팔레트·캔버스·속성 패널)과 메뉴를 표시한다', () => {
    render(<App />);
    expect(screen.getByRole('complementary', { name: '블록 팔레트' })).toBeInTheDocument();
    expect(screen.getByTestId('flow-canvas')).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: '속성 패널' })).toBeInTheDocument();
    const menubar = screen.getByRole('menubar', { name: '주 메뉴' });
    for (const name of ['파일', '편집', '삽입', '보기', '창']) {
      expect(within(menubar).getByRole('menuitem', { name })).toBeInTheDocument();
    }
  });

  it('보기 메뉴를 펼쳐 눈금자를 끄면 체크가 풀린다', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('menuitem', { name: '보기' }));
    const ruler = screen.getByRole('menuitemcheckbox', { name: '눈금자' });
    expect(ruler).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(ruler);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('menuitem', { name: '보기' }));
    expect(screen.getByRole('menuitemcheckbox', { name: '눈금자' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
  });
});
