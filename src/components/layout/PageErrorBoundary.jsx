import { Component } from "react";
import { ErrorBox } from "../ui/StatusViews";

/*
  Catches a page that fails to draw or load, so the menu keeps working (PR-416). Shows a plain message and a
  reference, never the technical error.
*/
export class PageErrorBoundary extends Component {
  state = { reference: null };

  static getDerivedStateFromError() {
    return { reference: `ERR-${Date.now().toString(36).toUpperCase()}` };
  }

  render() {
    if (!this.state.reference) return this.props.children;
    return (
      <div className="mx-auto max-w-xl py-10">
        <ErrorBox
          message="This page couldn't open. Nothing you saved was lost. Try again, and if it keeps happening, contact support with this reference."
          requestId={this.state.reference}
          retryLabel="Try again"
          onRetry={() => this.setState({ reference: null })}
        />
      </div>
    );
  }
}
