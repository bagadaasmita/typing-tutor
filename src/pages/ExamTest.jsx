import { Link, useParams } from "react-router-dom";
import { useExamPassage } from "../hooks/useExamPassages";
import EnglishExam from "../components/EnglishExam";
import GujaratiExam from "../components/GujaratiExam";

function Message({ title, text }) {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="mt-2 text-gray-600">{text}</p>
      <Link to="/typing-exams" className="inline-block mt-6 px-5 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
        Back to Typing Exams
      </Link>
    </div>
  );
}

export default function ExamTest() {
  const { id } = useParams();
  const { passage, error, loading } = useExamPassage(id);

  if (loading) {
    return <div className="py-24 text-center text-gray-500">Loading the test...</div>;
  }

  if (error) {
    return <Message title="Could not load the test" text={error} />;
  }

  if (!passage) {
    return <Message title="Test not found" text="This test does not exist or is not available any more." />;
  }

  // key resets the test when another passage is opened
  if (passage.language === "gujarati") {
    return <GujaratiExam key={passage.id} passage={passage} />;
  }

  return <EnglishExam key={passage.id} passage={passage} />;
}