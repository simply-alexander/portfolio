import React from 'react';
import axios from 'axios';
import BasePage from '../components/BasePage';
import BaseLayout from '../components/layouts/BaseLayout';
import Link from 'next/link';

class Portfolios extends React.Component {
  static async getInitialProps() {
    let posts = [];

    try {
      const response = await axios.get('https://jsonplaceholder.typicode.com/posts');
      posts = response.data;
    } catch(err) {
      console.error(err);
    }

    return {posts: posts.splice(0, 10)};
  }

  renderPosts(posts) {
    return posts.map((post, index) => {
      return (
        <li key={index}> 
          <Link href={`/portfolio/${post.id}`} style={{fontSize: '20px'}}>
            {post.title}
          </Link>
        </li>
      )
    })
  }
  
  render() {
    const { posts } = this.props;

    return (
      <BaseLayout {...this.props.auth}>
        <BasePage className="portfolios-page">
          <h1>Portfolios</h1>
          <ul>
            { this.renderPosts(posts) }
          </ul>
        </BasePage>
      </BaseLayout>
    )
  }
}

export default Portfolios;