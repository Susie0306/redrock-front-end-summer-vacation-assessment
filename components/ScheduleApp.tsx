"use client"

import { useState } from "react"
import { ClassSchedule } from "./class-schedule"
import type { Semester } from "@/lib/mock-data"

interface ScheduleAppProps {
  initialSemester: Semester
}

export function ScheduleApp({ initialSemester }: ScheduleAppProps) {
  const [semester] = useState<Semester>(initialSemester)

  return (
    <div className="container mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-center">Class Schedule</h1>
        <p className="text-center text-muted-foreground mt-2">
          {semester.name} - {semester.year}
        </p>
      </div>

      <ClassSchedule semester={semester} />
    </div>
  )
}
