export type GymClass = {
  id: string;
  title: string;
  trainer: string;
  timeLabel: string;
  capacity: number;
  bookedCount: number;
  waitlistCount: number;
};

export function bookClassSpot(gymClass: GymClass): {
  updated: GymClass;
  status: "BOOKED" | "WAITLISTED";
} {
  if (gymClass.bookedCount < gymClass.capacity) {
    return {
      status: "BOOKED",
      updated: { ...gymClass, bookedCount: gymClass.bookedCount + 1 },
    };
  }
  return {
    status: "WAITLISTED",
    updated: { ...gymClass, waitlistCount: gymClass.waitlistCount + 1 },
  };
}

export function cancelClassSpot(gymClass: GymClass): GymClass {
  if (gymClass.bookedCount <= 0) return gymClass;

  if (gymClass.waitlistCount > 0) {
    // Promote 1 member from waitlist into the opened spot
    return {
      ...gymClass,
      waitlistCount: gymClass.waitlistCount - 1,
    };
  }

  return {
    ...gymClass,
    bookedCount: gymClass.bookedCount - 1,
  };
}
