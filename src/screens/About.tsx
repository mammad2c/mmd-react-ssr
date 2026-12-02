import axios from 'axios';
import type { PageComponent } from '../types';

interface Post {
  id: number;
  title: string;
  body: string;
}

const About: PageComponent<Post[]> = ({ initialData }) => {
  if (!initialData) {
    return null;
  }

  return (
    <div className="about">
      <h1>About</h1>
      {initialData.map((item) => (
        <div key={item.id}>
          <h3>{item.title}</h3>
          <div>{item.body}</div>
          <hr />
        </div>
      ))}
    </div>
  );
};

About.getInitialData = async () => {
  const api = await axios.get<Post[]>(
    'https://jsonplaceholder.typicode.com/posts'
  );

  return api.data;
};

export default About;
