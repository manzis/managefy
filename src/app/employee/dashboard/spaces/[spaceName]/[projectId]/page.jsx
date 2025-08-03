'use client';
import { useEffect, useState } from 'react';
import ProjectContainer from './ProjectContainer';
import { useParams } from 'next/navigation';
import Loader from '../../../../../../components/loader/loader';

export default function ProjectPage() {
  const { projectId } = useParams();
  const [projectDetails, setProjectDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!projectId) return;

    const fetchProjectDetails = async () => {
      try {
        const res = await fetch(`/api/projects/projectDetails/${projectId}`);
        if (!res.ok) throw new Error('Failed to fetch project details');
        const data = await res.json();
        setProjectDetails(data);
      } catch (err) {
        console.error('Error fetching project:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProjectDetails();
  }, [projectId]);

  if (loading) return <Loader />;
  if (!projectDetails) return <div>Project not found</div>;

  return <ProjectContainer projectDetails={projectDetails} />;
}
