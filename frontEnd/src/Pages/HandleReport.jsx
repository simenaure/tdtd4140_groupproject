import { Text } from '@chakra-ui/react';

function HandleReport() {
  const reportString = sessionStorage.getItem("report");
  const report = JSON.parse(reportString);

  console.log(report.ReportID)

  function handleExitReportDisplay() {
    sessionStorage.removeItem('report');
    navigate('/');
  }

  return (
    <Text>{report.ReportID}</Text>
  )
}

export default HandleReport