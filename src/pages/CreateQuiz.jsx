import React from 'react';
import MetaTags from '../components/SEO/MetaTags';
import QuizCreator from '../components/Quiz/QuizCreator';

const CreateQuiz = () => (
  <>
    <MetaTags
      title="Create Bible Quiz - BibleQ Quiz Maker"
      description="Create custom Bible quizzes with multiple-choice questions. Perfect for Sunday school, small groups, and Bible study sessions."
    />
    <QuizCreator />
  </>
);

export default CreateQuiz;
