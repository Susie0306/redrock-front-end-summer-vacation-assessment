"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/layout-components"
import { Badge } from "@/components/ui/data-display-components"
import type { Semester, ScheduledCourse, TimeSlot } from "@/lib/mock-data"

interface ClassScheduleProps {
  semester: Semester
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
const TIME_SLOTS = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"]

export function ClassSchedule({ semester }: ClassScheduleProps) {
  const getCourseAtTime = (day: string, time: string): ScheduledCourse | null => {
    for (const course of semester.courses) {
      for (const slot of course.timeSlots) {
        if (slot.day === day) {
          const slotStart = Number.parseInt(slot.startTime.split(":")[0])
          const slotEnd = Number.parseInt(slot.endTime.split(":")[0])
          const currentTime = Number.parseInt(time.split(":")[0])

          if (currentTime >= slotStart && currentTime < slotEnd) {
            return course
          }
        }
      }
    }
    return null
  }

  const getTimeSlotInfo = (day: string, time: string): TimeSlot | null => {
    for (const course of semester.courses) {
      for (const slot of course.timeSlots) {
        if (slot.day === day) {
          const slotStart = Number.parseInt(slot.startTime.split(":")[0])
          const slotEnd = Number.parseInt(slot.endTime.split(":")[0])
          const currentTime = Number.parseInt(time.split(":")[0])

          if (currentTime >= slotStart && currentTime < slotEnd) {
            return slot
          }
        }
      }
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Schedule Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="grid grid-cols-6 gap-2 min-w-[800px]">
              {/* Header */}
              <div className="font-semibold text-center p-2">Time</div>
              {DAYS.map((day) => (
                <div key={day} className="font-semibold text-center p-2">
                  {day}
                </div>
              ))}

              {/* Time slots */}
              {TIME_SLOTS.map((time) => (
                <React.Fragment key={time}>
                  <div className="text-sm text-muted-foreground text-center p-2 border-r">{time}</div>
                  {DAYS.map((day) => {
                    const course = getCourseAtTime(day, time)
                    const timeSlot = getTimeSlotInfo(day, time)

                    return (
                      <div key={`${day}-${time}`} className="p-1 border border-border min-h-[60px]">
                        {course && timeSlot && (
                          <div
                            className="h-full rounded p-2 text-white text-xs"
                            style={{ backgroundColor: course.color }}
                          >
                            <div className="font-semibold truncate">{course.code}</div>
                            <div className="truncate">{course.name}</div>
                            <div className="truncate">{timeSlot.location}</div>
                            <div className="text-xs opacity-90">
                              {timeSlot.startTime} - {timeSlot.endTime}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Course List */}
      <Card>
        <CardHeader>
          <CardTitle>Course List</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {semester.courses.map((course) => (
              <Card key={course.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold">{course.code}</h3>
                      <p className="text-sm text-muted-foreground">{course.name}</p>
                    </div>
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: course.color }} />
                  </div>

                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Instructor:</span> {course.instructor}
                    </div>
                    <div>
                      <span className="font-medium">Credits:</span> {course.credits}
                    </div>
                    <div>
                      <span className="font-medium">Department:</span> {course.department}
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="font-medium text-sm mb-1">Schedule:</div>
                    <div className="space-y-1">
                      {course.timeSlots.map((slot, index) => (
                        <div key={index} className="text-xs">
                          <Badge variant="outline" className="mr-1">
                            {slot.day}
                          </Badge>
                          {slot.startTime} - {slot.endTime} at {slot.location}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
