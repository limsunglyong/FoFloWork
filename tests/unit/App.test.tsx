import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from '../../src/app/App';

describe('App', () => {
  it('상단 바에 앱 이름과 버전을 표시한다', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'FoFloWork' })).toBeInTheDocument();
    expect(screen.getByTestId('app-version')).toHaveTextContent(/^v\d+\.\d+\.\d+$/);
  });
});
