import React from 'react';
import BaseLayout from '../components/layouts/BaseLayout';
import BasePage from '../components/BasePage';
import auth0 from '../services/auth0';
import { withRouter } from 'next/router';

class Callback extends React.Component {

  async componentDidMount() {
    try {
      if (auth0.auth0) await auth0.handleAuthentication();
    } finally {
      this.props.router.replace('/');
    }
  }

  render() {
    return (
      <BaseLayout>
        <BasePage>
          <h1> Authenticating... </h1>
        </BasePage>
      </BaseLayout>
    )
  }
}

export default withRouter(Callback);
