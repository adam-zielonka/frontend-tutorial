import React from 'react';
import Success from '@theme-original/Icon/Success';
import type {Props} from '@theme/Icon/Success';

/** The copied tick on code blocks wears the pass colour (Docusaurus hard-codes #00d600, 1.86:1 on light code). */
export default function IconSuccess(props: Props) {
  return <Success {...props} style={{...props.style, color: 'var(--ft-success)'}} />;
}
