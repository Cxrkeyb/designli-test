import React from 'react';
import { render } from '@testing-library/react-native';
import { PriceChange } from '../src/components/PriceChange';
import { colors } from '../src/theme';

describe('PriceChange', () => {
  it('muestra el signo + y color verde cuando sube', () => {
    const { getByText } = render(
      <PriceChange change={1.5} percentChange={0.75} />,
    );
    const node = getByText('+0.75%');
    expect(node).toBeTruthy();
    expect(node.props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ color: colors.positive })]),
    );
  });

  it('muestra color rojo cuando baja', () => {
    const { getByText } = render(
      <PriceChange change={-2} percentChange={-1.2} />,
    );
    const node = getByText('-1.20%');
    expect(node.props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ color: colors.negative })]),
    );
  });
});
