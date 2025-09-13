// 保持原有的接口定义以兼容现有代码
export interface Course {
  id: number
  name: string
  shortName?: string
  room: string
  building?: string
  teacher: string
  teacherId?: string
  type: string
  courseType?: string
  color: string
  day: number
  startTime: number
  endTime: number
  weeks: string
  weekList?: number[]
  credits?: number
  department?: string
  courseCode?: string
  isActive?: boolean
}

export interface TimeSlot {
  day: string
  startTime: string
  endTime: string
  location: string
}

export interface ScheduledCourse extends Course {
  timeSlots: TimeSlot[]
  color: string
}

export interface Semester {
  id: string
  name: string
  year: number
  startDate: string
  endDate: string
  courses: ScheduledCourse[]
}

/**
 * 时间配置 - 定义每节课的具体时间段
 * 包含12个时间段，从早上8点到晚上22点55分
 */
export const mockTimeConfig = {
  periods: [
    { period: 1, startTime: "08:00", endTime: "08:45" },
    { period: 2, startTime: "08:55", endTime: "09:40" },
    { period: 3, startTime: "10:15", endTime: "11:00" },
    { period: 4, startTime: "11:10", endTime: "11:55" },
    { period: 5, startTime: "14:00", endTime: "14:45" },
    { period: 6, startTime: "14:55", endTime: "15:40" },
    { period: 7, startTime: "16:15", endTime: "17:00" },
    { period: 8, startTime: "17:10", endTime: "17:55" },
    { period: 9, startTime: "19:00", endTime: "19:45" },
    { period: 10, startTime: "19:55", endTime: "20:40" },
    { period: 11, startTime: "21:15", endTime: "22:00" },
    { period: 12, startTime: "22:10", endTime: "22:55" },
  ],
}

/**
 * 基础课程模板数据
 * 包含所有常规课程的基本信息，如课程名称、教室、教师、时间等
 * 这些课程会根据周数进行过滤显示
 */
const baseCourses = [
  {
    id: 1,
    name: "Python程序设计",
    shortName: "Python程序...",
    room: "2310",
    building: "二教",
    teacher: "杭芹",
    color: "#F9E8D8", // 浅橙色背景
    day: 1, // 周一
    startTime: 1, // 第1节课
    endTime: 2, // 第2节课
    weeks: "1-8周",
    weekList: [1, 2, 3, 4, 5, 6, 7, 8], // 具体的周数列表
    credits: 3,
    courseType: "必修",
  },
  {
    id: 2,
    name: "体育1(下)",
    shortName: "体育1(下...)",
    room: "室外灯光篮球场06",
    building: "灯光篮球场",
    teacher: "刘玉林",
    color: "#F9E8D8",
    day: 3, // 周三
    startTime: 1,
    endTime: 2,
    weeks: "1-16周",
    weekList: Array.from({ length: 16 }, (_, i) => i + 1), // 生成1-16的数组
    credits: 1,
    courseType: "必修",
  },
  {
    id: 3,
    name: "国家安全教育",
    shortName: "国家安全教育",
    room: "2406",
    building: "二教",
    teacher: "庄琳璘",
    color: "#F9E8D8",
    day: 4, // 周四
    startTime: 1,
    endTime: 2,
    weeks: "1-4周",
    weekList: [1, 2, 3, 4],
    credits: 1,
    courseType: "必修",
  },
  {
    id: 4,
    name: "高等数学A(下)",
    shortName: "高等数学A(下)",
    room: "2201",
    building: "二教",
    teacher: "刘勇(理)",
    color: "#F9E8D8",
    day: 5, // 周五
    startTime: 1,
    endTime: 2,
    weeks: "1-16周",
    weekList: Array.from({ length: 16 }, (_, i) => i + 1),
    credits: 5,
    courseType: "必修",
  },
  {
    id: 5,
    name: "通用学术英语",
    shortName: "通用学术英...",
    room: "4517",
    building: "四教",
    teacher: "田禾",
    color: "#F9E8D8",
    day: 2, // 周二
    startTime: 3, // 第3节课
    endTime: 4, // 第4节课
    weeks: "1-16周",
    weekList: Array.from({ length: 16 }, (_, i) => i + 1),
    credits: 2,
    courseType: "必修",
  },
  {
    id: 6,
    name: "高等数学A(下)",
    shortName: "高等数学A(下)",
    room: "2115",
    building: "二教",
    teacher: "刘勇(理)",
    color: "#F9E8D8",
    day: 3, // 周三
    startTime: 3,
    endTime: 4,
    weeks: "1-16周",
    weekList: Array.from({ length: 16 }, (_, i) => i + 1),
    credits: 5,
    courseType: "必修",
  },
  {
    id: 7,
    name: "高等数学A(下)",
    shortName: "高等数学A(下)",
    room: "2115",
    building: "二教",
    teacher: "刘勇(理)",
    color: "#F9E3E5", // 浅粉色背景
    day: 1, // 周一
    startTime: 5, // 第5节课
    endTime: 6, // 第6节课
    weeks: "1-16周",
    weekList: Array.from({ length: 16 }, (_, i) => i + 1),
    credits: 5,
    courseType: "必修",
  },
  {
    id: 8,
    name: "思想道德与法治",
    shortName: "思想道德与...",
    room: "2408",
    building: "二教",
    teacher: "董翼",
    color: "#F9E3E5",
    day: 3, // 周三
    startTime: 5,
    endTime: 7, // 跨3节课
    weeks: "1-16周",
    weekList: Array.from({ length: 16 }, (_, i) => i + 1),
    credits: 3,
    courseType: "必修",
  },
  {
    id: 9,
    name: "通用学术英语2",
    shortName: "通用学术英...",
    room: "网络教室(虚拟)2",
    building: "网络教室(虚拟)2",
    teacher: "田禾",
    color: "#F9E3E5",
    day: 4, // 周四
    startTime: 5,
    endTime: 6,
    weeks: "1,3,5,9,11,13,15周", // 不连续的周数
    weekList: [1, 3, 5, 9, 11, 13, 15],
    credits: 2,
    courseType: "必修",
  },
  {
    id: 10,
    name: "线性代数",
    shortName: "线性代数",
    room: "2202",
    building: "二教",
    teacher: "耿金玲",
    color: "#F9E3E5",
    day: 5, // 周五
    startTime: 5,
    endTime: 6,
    weeks: "1-6,9-11,13-16周", // 复杂的周数范围
    weekList: [1, 2, 3, 4, 5, 6, 9, 10, 11, 13, 14, 15, 16],
    credits: 3,
    courseType: "必修",
  },
  {
    id: 11,
    name: "中国共产党简史",
    shortName: "中国共产党...",
    room: "3211",
    building: "三教",
    teacher: "邓庆伟",
    color: "#DDE3F9", // 浅紫色背景
    day: 2, // 周二
    startTime: 9, // 第9节课（晚上）
    endTime: 10,
    weeks: "1-8周",
    weekList: [1, 2, 3, 4, 5, 6, 7, 8],
    credits: 2,
    courseType: "选修",
  },
  {
    id: 12,
    name: "大学生心理健康教育",
    shortName: "大学生心理...",
    room: "3209",
    building: "三教",
    teacher: "郑思敏",
    color: "#DDE3F9",
    day: 4, // 周四
    startTime: 9,
    endTime: 10,
    weeks: "1-6,8-12,14-16周", // 跳过第7、13周
    weekList: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 14, 15, 16],
    credits: 1,
    courseType: "必修",
  },
]

/**
 * 额外课程数据
 * 包含一些特殊时间安排的课程，如实验课、实践课等
 * 这些课程只在特定周数出现
 */
const extraCourses = [
  {
    id: 13,
    name: "Python程序设计实验",
    shortName: "Python实验...",
    room: "B401/B402",
    building: "实验楼",
    teacher: "杭芹",
    color: "#F9E8D8",
    day: 1, // 周一
    startTime: 3,
    endTime: 4,
    weeks: "3-10周", // 从第3周开始的实验课
    weekList: [3, 4, 5, 6, 7, 8, 9, 10],
    credits: 1,
    courseType: "必修",
  },
  {
    id: 14,
    name: "线性代数",
    shortName: "线性代数",
    room: "2202",
    building: "二教",
    teacher: "耿金铃",
    color: "#DDE3F9",
    day: 3, // 周三
    startTime: 9, // 晚上时间
    endTime: 10,
    weeks: "3,5,7,9,11,13,15,17周", // 单数周
    weekList: [3, 5, 7, 9, 11, 13, 15, 17],
    credits: 3,
    courseType: "必修",
  },
  {
    id: 15,
    name: "思想政治理论课实践教学",
    shortName: "思想政治理...",
    room: "4204",
    building: "四教",
    teacher: "董翼",
    color: "#DDE3F9",
    day: 1, // 周一
    startTime: 9,
    endTime: 10,
    weeks: "第3周", // 仅第3周
    weekList: [3],
    credits: 1,
    courseType: "必修",
  },
]

// 用户自定义行程数据（初始为空）
export const mockSchedules = []

/**
 * 生成指定周数的课程数据
 * @param weekNumber 周数（1-21）
 * @returns 该周的所有课程数组
 */
export const generateWeekData = (weekNumber: number) => {
  // 合并基础课程和额外课程
  const allCourses = [...baseCourses, ...extraCourses]

  // 过滤出当前周数包含的课程
  return allCourses
    .filter((course) => course.weekList.includes(weekNumber))
    .map((course) => ({
      ...course,
      // 为每周的课程生成唯一ID（周数*100 + 原ID）
      id: weekNumber * 100 + course.id,
      // 添加必要的额外字段
      type: "required",
      department: "学院",
      courseCode: `CODE${course.id}`,
      isActive: true,
      teacherId: `T${course.id.toString().padStart(3, "0")}`,
    }))
}

/**
 * 生成整学期课程数据
 * 用于整学期视图，显示所有课程的完整信息
 * @returns 整学期的所有课程数组
 */
export const generateSemesterData = () => {
  return [...baseCourses, ...extraCourses].map((course) => ({
    ...course,
    // 添加必要的额外字段
    type: "required",
    department: "学院",
    courseCode: `CODE${course.id}`,
    isActive: true,
    teacherId: `T${course.id.toString().padStart(3, "0")}`,
  }))
}

// 为了兼容现有的 Semester 接口，添加一个转换函数
export const mockSemesterData: Semester = {
  id: "fall2024",
  name: "2024年秋季学期",
  year: 2024,
  startDate: "2024-08-26",
  endDate: "2024-12-15",
  courses: generateSemesterData().map(course => ({
    ...course,
    timeSlots: [{
      day: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"][course.day - 1],
      startTime: mockTimeConfig.periods[course.startTime - 1]?.startTime || "08:00",
      endTime: mockTimeConfig.periods[course.endTime - 1]?.endTime || "08:45",
      location: course.room
    }]
  }))
}

// 导出基础课程数据供其他组件使用
export const mockCourses = baseCourses

// 将数据导出到全局对象，便于调试
if (typeof window !== "undefined") {
  ; (window as any).mockData = {
    generateWeekData,
    generateSemesterData,
    mockTimeConfig,
  }
}

console.log("Mock.js 已初始化完成")
