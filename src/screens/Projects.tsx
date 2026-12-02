import axios from 'axios';
import type { PageComponent } from '../types';

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  website: string;
}

const Projects: PageComponent<User[]> = ({ initialData }) => {
  if (!initialData) {
    return null;
  }

  return (
    <div>
      <h1>Projects</h1>

      {initialData.map((item) => (
        <div key={item.id}>
          <h3>{item.name}</h3>
          <p>{item.email}</p>
          <p>{item.phone}</p>
          <p>
            <a href={item.website}>{item.website}</a>
          </p>
          <hr />
        </div>
      ))}
    </div>
  );
};

Projects.getInitialData = async () => {
  const api = await axios.get<User[]>(
    'https://jsonplaceholder.typicode.com/users'
  );

  return api.data;
};

export default Projects;
