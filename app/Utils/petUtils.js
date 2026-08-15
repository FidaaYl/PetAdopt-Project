import moment from 'moment';

export const calculatePetAge = (createdAt, initialAge) => {
  

  // Check if initialAge is valid
  const parsedInitialAge = parseFloat(initialAge);
  if (isNaN(parsedInitialAge)) {
    return 'Unknown';
  }

  let creationMoment;

  // Handle Firestore Timestamp string (e.g., "Timestamp(seconds=1742255003, nanoseconds=372000000)")
  if (typeof createdAt === 'string' && createdAt.startsWith("Timestamp(")) {
    // Extract seconds and nanoseconds from the string
    const match = createdAt.match(/seconds=(\d+), nanoseconds=(\d+)/);
    if (match) {
      const seconds = parseInt(match[1], 10);
      creationMoment = moment.unix(seconds);
    }
  }
  // Handle Firestore Timestamp object (e.g., { seconds: 1742255003, nanoseconds: 372000000 })
  else if (createdAt?.seconds && typeof createdAt.seconds === 'number') {
    creationMoment = moment.unix(createdAt.seconds);
  }
  // Handle JavaScript Date object
  else if (createdAt instanceof Date) {
    creationMoment = moment(createdAt);
  }
  // Handle ISO string (e.g., "2023-10-10T23:44:03.000Z")
  else if (typeof createdAt === 'string') {
    creationMoment = moment(createdAt);
  }
  // Fallback for invalid createdAt
  else {
    return `${parsedInitialAge.toFixed(1)} YRS`;
  }

  const now = moment();

  // Calculate the time elapsed since the post was created (in years)
  const elapsedYears = now.diff(creationMoment, 'years', true); // true for floating-point result

  // Add the elapsed time to the initial age
  const currentAge = parsedInitialAge + elapsedYears;

  return currentAge.toFixed(1) + ' YRS';
};