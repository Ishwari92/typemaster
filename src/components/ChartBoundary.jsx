import { Component } from 'react';

/** The chart loads separately; if that fails, the rest of the page stays usable. */
export default class ChartBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <p className="text-muted">The chart couldn't be loaded. Reload the page to try again.</p>;
  }
}
