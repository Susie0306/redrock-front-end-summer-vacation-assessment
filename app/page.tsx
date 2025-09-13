"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { ChevronLeft, Plus } from "lucide-react"
import { mockTimeConfig, generateWeekData, generateSemesterData } from "@/lib/mock-data"

// ==================== 类型定义 ====================

/**
 * 课程数据接口
 * 定义课程的所有属性，包括基本信息、时间安排、学分等
 */
interface Course {
  id: number
  name: string // 完整课程名称
  shortName?: string // 显示用的简短名称
  room: string // 教室
  building?: string // 教学楼
  teacher: string // 教师姓名
  teacherId?: string // 教师ID
  type: string // 课程类型
  courseType?: string // 课程性质（必修/选修）
  color: string // 显示颜色
  day: number // 星期几（1-7）
  startTime: number // 开始节次
  endTime: number // 结束节次
  weeks: string // 周数描述
  weekList?: number[] // 具体周数列表
  credits?: number // 学分
  department?: string // 开课院系
  courseCode?: string // 课程代码
  isActive?: boolean // 是否激活
}

/**
 * 用户自定义行程接口
 * 用于存储用户添加的个人行程安排
 */
interface Schedule {
  id: number
  title: string // 行程标题
  content: string // 行程内容
  day: number // 星期几
  startTime: number // 开始节次
  endTime: number // 结束节次
  type: string // 行程类型
  color: string // 显示颜色
  isReminder?: boolean // 是否提醒
  isTodo?: boolean // 是否加入待办
  createTime?: string // 创建时间
  updateTime?: string // 更新时间
  weekNumber?: number // 所属周数
  weeks?: string // 周数描述
}

/**
 * 时间配置接口
 * 定义每节课的具体时间段
 */
interface TimeConfig {
  periods: Array<{
    period: number // 节次
    startTime: string // 开始时间
    endTime: string // 结束时间
  }>
}

/**
 * 时间选择接口
 * 用于行程添加时的时间选择
 */
interface TimeSelection {
  day: number // 星期几
  startTime: number // 开始节次
  endTime: number // 结束节次
}

// ==================== 常量定义 ====================

// 星期名称数组
const WEEK_DAYS = ["周一", "周二", "周三", "周四", "周五", "周六", "周天"]

// 时间节次数组（1-12节）
const TIME_SLOTS = Array.from({ length: 12 }, (_, i) => i + 1)

// 行程类型预设选项
const SCHEDULE_TYPES = ["自习", "值班", "考试", "英语", "开会", "作业", "补课", "实验", "复习", "学习"]

// 时间选择器选项
const TIME_OPTIONS = [
  "第一节课",
  "第二节课",
  "第三节课",
  "第四节课",
  "中午",
  "第五节课",
  "第六节课",
  "第七节课",
  "第八节课",
  "傍晚",
  "第九节课",
  "第十节课",
  "第十一节课",
  "第十二节课",
]

// 周数中文名称
const WEEK_NAMES = [
  "一",
  "二",
  "三",
  "四",
  "五",
  "六",
  "七",
  "八",
  "九",
  "十",
  "十一",
  "十二",
  "十三",
  "十四",
  "十五",
  "十六",
  "十七",
  "十八",
  "十九",
  "二十",
  "二十一",
]

// ==================== 工具函数 ====================

/**
 * 将时间选项转换为数值
 * @param option 时间选项字符串
 * @returns 对应的数值
 */
const getTimeValue = (option: string): number => {
  const timeMap: { [key: string]: number } = {
    第一节课: 1,
    第二节课: 2,
    第三节课: 3,
    第四节课: 4,
    中午: 4.5,
    第五节课: 5,
    第六节课: 6,
    第七节课: 7,
    第八节课: 8,
    傍晚: 8.5,
    第九节课: 9,
    第十节课: 10,
    第十一节课: 11,
    第十二节课: 12,
  }
  return timeMap[option] || 1
}

/**
 * 将数值转换为时间选项
 * @param value 数值
 * @returns 对应的时间选项字符串
 */
const getTimeOption = (value: number): string => {
  const optionMap: { [key: number]: string } = {
    1: "第一节课",
    2: "第二节课",
    3: "第三节课",
    4: "第四节课",
    4.5: "中午",
    5: "第五节课",
    6: "第六节课",
    7: "第七节课",
    8: "第八节课",
    8.5: "傍晚",
    9: "第九节课",
    10: "第十节课",
    11: "第十一节课",
    12: "第十二节课",
  }
  return optionMap[value] || "第一节课"
}

/**
 * 获取触摸或鼠标事件的位置坐标
 * @param e 触摸或鼠标事件
 * @returns 坐标对象 {x, y}
 */
const getEventPosition = (e: React.TouchEvent | React.MouseEvent) => {
  if ("touches" in e) {
    return { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  return { x: (e as React.MouseEvent).clientX, y: (e as React.MouseEvent).clientY }
}

/**
 * 获取触摸或鼠标事件结束时的位置坐标
 * @param e 触摸或鼠标事件
 * @returns 坐标对象 {x, y}
 */
const getEventEndPosition = (e: React.TouchEvent | React.MouseEvent) => {
  if ("changedTouches" in e) {
    return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY }
  }
  return { x: (e as React.MouseEvent).clientX, y: (e as React.MouseEvent).clientY }
}

/**
 * 根据背景颜色获取对应的文字颜色
 * @param backgroundColor 背景颜色
 * @returns 文字颜色
 */
const getTextColor = (backgroundColor: string) => {
  const colorMap: { [key: string]: string } = {
    "#F9E8D8": "#E5832A", // 浅橙色背景 -> 深橙色文字
    "#F9E3E5": "#EE6B6B", // 浅粉色背景 -> 深粉色文字
    "#DDE3F9": "#4167E7", // 浅紫色背景 -> 深紫色文字
  }
  return colorMap[backgroundColor] || "#F7A028" // 默认橙色
}

/**
 * 获取指定周数的日期信息
 * @param weekNumber 周数
 * @returns 包含日期数组和月份的对象
 */
const getWeekDates = (weekNumber: number) => {
  // 预设的每周日期数据（模拟真实学期日期）
  const weekDates = [
    ["24日", "25日", "26日", "27日", "28日", "1日", "2日"],
    ["3日", "4日", "5日", "6日", "7日", "8日", "9日"],
    ["10日", "11日", "12日", "13日", "14日", "15日", "16日"],
    ["17日", "18日", "19日", "20日", "21日", "22日", "23日"],
    ["24日", "25日", "26日", "27日", "28日", "29日", "30日"],
    ["31日", "1日", "2日", "3日", "4日", "5日", "6日"],
    ["7日", "8日", "9日", "10日", "11日", "12日", "13日"],
    ["14日", "15日", "16日", "17日", "18日", "19日", "20日"],
    ["21日", "22日", "23日", "24日", "25日", "26日", "27日"],
    ["28日", "29日", "30日", "1日", "2日", "3日", "4日"],
    ["5日", "6日", "7日", "8日", "9日", "10日", "11日"],
    ["12日", "13日", "14日", "15日", "16日", "17日", "18日"],
    ["19日", "20日", "21日", "22日", "23日", "24日", "25日"],
    ["26日", "27日", "28日", "29日", "30日", "31日", "1日"],
    ["2日", "3日", "4日", "5日", "6日", "7日", "8日"],
    ["9日", "10日", "11日", "12日", "13日", "14日", "15日"],
    ["16日", "17日", "18日", "19日", "20日", "21日", "22日"],
    ["23日", "24日", "25日", "26日", "27日", "28日", "29日"],
    ["30日", "1日", "2日", "3日", "4日", "5日", "6日"],
    ["7日", "8日", "9日", "10日", "11日", "12日", "13日"],
    ["14日", "15日", "16日", "17日", "18日", "19日", "20日"],
  ]

  // 对应的月份数据
  const weekMonths = [2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 6, 7, 7, 7]

  const dates = weekDates[weekNumber - 1] || weekDates[0]
  const month = weekMonths[weekNumber - 1] || 2
  return { dates, month }
}

// ==================== 主组件 ====================

const ScheduleApp: React.FC<{ initialSemester: any }> = ({ initialSemester }) => {
  // ==================== 状态定义 ====================

  // 主要数据状态
  const [courses, setCourses] = useState<Course[]>([]) // 课程数据
  const [schedules, setSchedules] = useState<Schedule[]>([]) // 用户行程数据
  const [timeConfig, setTimeConfig] = useState<TimeConfig | null>(null) // 时间配置
  const [currentView, setCurrentView] = useState("schedule") // 当前视图
  const [currentWeek, setCurrentWeek] = useState(1) // 当前周数
  const [totalWeeks, setTotalWeeks] = useState(21) // 总周数
  const [isSemesterView, setIsSemesterView] = useState(false) // 是否为整学期视图

  // UI 显示状态
  const [isExpanded, setIsExpanded] = useState(false) // 课表是否展开
  const [showCourseDetail, setShowCourseDetail] = useState(false) // 是否显示课程详情
  const [showScheduleDetail, setShowScheduleDetail] = useState(false) // 是否显示行程详情
  const [showTimePicker, setShowTimePicker] = useState(false) // 是否显示时间选择器
  const [showWeekPicker, setShowWeekPicker] = useState(false) // 是否显示周数选择器

  // 选中项状态
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null) // 选中的课程
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null) // 选中的行程
  const [selectedSlot, setSelectedSlot] = useState<{ day: number; time: number } | null>(null) // 选中的时间槽
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null) // 正在编辑的行程

  // 表单状态
  const [scheduleForm, setScheduleForm] = useState({
    title: "", // 行程标题
    content: "", // 行程内容
    step: 1, // 当前步骤（1-3）
  })
  const [timeSelections, setTimeSelections] = useState<TimeSelection[]>([{ day: 1, startTime: 1, endTime: 1 }]) // 时间选择列表
  const [currentTimeSelectionIndex, setCurrentTimeSelectionIndex] = useState(0) // 当前编辑的时间选择索引
  const [selectedDay, setSelectedDay] = useState(1) // 选中的星期
  const [selectedStartTime, setSelectedStartTime] = useState(1) // 选中的开始时间
  const [selectedEndTime, setSelectedEndTime] = useState(1) // 选中的结束时间
  const [selectedWeekForSchedule, setSelectedWeekForSchedule] = useState(1) // 行程所属周数

  // 拖拽和交互状态
  const [isDragging, setIsDragging] = useState(false) // 是否正在拖拽
  const [isDetailDragging, setIsDetailDragging] = useState(false) // 详情页是否正在拖拽
  const [dragStartY, setDragStartY] = useState(0) // 拖拽开始Y坐标
  const [dragCurrentY, setDragCurrentY] = useState(0) // 拖拽当前Y坐标
  const [detailDragStartY, setDetailDragStartY] = useState(0) // 详情页拖拽开始Y坐标
  const [detailDragCurrentY, setDetailDragCurrentY] = useState(0) // 详情页拖拽当前Y坐标
  const [swipeStartX, setSwipeStartX] = useState(0) // 滑动开始X坐标
  const [swipeStartY, setSwipeStartY] = useState(0) // 滑动开始Y坐标
  const [isSwipeHorizontal, setIsSwipeHorizontal] = useState(false) // 是否为水平滑动
  const [isMobile, setIsMobile] = useState(false) // 是否为移动设备
  const [isMouseDown, setIsMouseDown] = useState(false) // 鼠标是否按下
  const [dragOffset, setDragOffset] = useState(0) // 拖拽偏移量



  // 提示弹窗状态
  const [showToast, setShowToast] = useState(false) // 是否显示提示
  const [toastMessage, setToastMessage] = useState("") // 提示消息内容

  const containerRef = useRef<HTMLDivElement>(null) // 容器引用

  // ==================== 副作用钩子 ====================

  /**
   * 设备检测副作用
   * 检测当前设备是否为移动设备，用于优化交互体验
   */
  useEffect(() => {
    const checkDevice = () => {
      const userAgent = navigator.userAgent.toLowerCase()
      const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/.test(userAgent)
      const isSmallScreen = window.innerWidth <= 768
      setIsMobile(isMobileDevice || isSmallScreen)
    }
    checkDevice()
    window.addEventListener("resize", checkDevice)
    return () => window.removeEventListener("resize", checkDevice)
  }, [])

  /**
   * 全局鼠标事件监听副作用
   * 确保拖拽操作的连续性，即使鼠标移出组件范围
   */
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isMouseDown && isDragging) {
        handleInteractionMove(e as any)
      }
    }
    const handleGlobalMouseUp = (e: MouseEvent) => {
      if (isMouseDown) {
        setIsMouseDown(false)
        handleInteractionEnd(e as any)
      }
    }
    if (!isMobile) {
      document.addEventListener("mousemove", handleGlobalMouseMove)
      document.addEventListener("mouseup", handleGlobalMouseUp)
    }
    return () => {
      if (!isMobile) {
        document.removeEventListener("mousemove", handleGlobalMouseMove)
        document.removeEventListener("mouseup", handleGlobalMouseUp)
      }
    }
  }, [isMouseDown, isDragging, isMobile])

  /**
   * 初始化数据副作用
   * 组件挂载时初始化时间配置和第一周数据
   */
  useEffect(() => {
    setTimeConfig(mockTimeConfig)
    loadWeekView(1)
  }, [])

  /**
   * 数据加载副作用
   * 当周数或视图模式改变时，重新加载对应数据
   */
  useEffect(() => {
    if (isSemesterView) {
      loadSemesterView()
    } else {
      loadWeekView(currentWeek)
    }
  }, [currentWeek, isSemesterView])

  /**
   * 时间选择器状态同步副作用
   * 当时间选择列表或当前索引改变时，同步选择器状态
   */
  useEffect(() => {
    if (timeSelections.length > 0 && timeSelections[currentTimeSelectionIndex]) {
      const selection = timeSelections[currentTimeSelectionIndex]
      setSelectedDay(selection.day)
      setSelectedStartTime(selection.startTime)
      setSelectedEndTime(selection.endTime)
    }
  }, [timeSelections, currentTimeSelectionIndex])

  /**
   * 行程周数同步副作用
   * 当前周数改变时，同步行程的默认周数
   */
  useEffect(() => {
    setSelectedWeekForSchedule(currentWeek)
  }, [currentWeek])

  // ==================== 数据加载函数 ====================

  /**
   * 加载指定周数的课表数据
   * @param weekNumber 周数
   */
  const loadWeekView = (weekNumber: number) => {
    try {
      // 生成该周的课程数据
      const weekCourses = generateWeekData(weekNumber)
      setCourses(weekCourses)

      // 从本地存储加载用户行程
      const userSchedules = JSON.parse(localStorage.getItem("userSchedules") || "[]")
      const currentWeekSchedules = userSchedules.filter(
        (schedule: Schedule) => schedule.weekNumber === weekNumber || !schedule.weekNumber,
      )
      setSchedules(currentWeekSchedules)
    } catch (error) {
      console.error("加载周数据失败:", error)
    }
  }

  /**
   * 加载整学期课表数据
   * 用于整学期视图，不显示用户自定义行程
   */
  const loadSemesterView = () => {
    try {
      const semesterCourses = generateSemesterData()
      setCourses(semesterCourses)
      setSchedules([]) // 整学期视图不显示用户行程
    } catch (error) {
      console.error("加载学期数据失败:", error)
    }
  }

  // ==================== 事件处理函数 ====================

  /**
   * 处理交互开始事件（触摸或鼠标按下）
   * @param e 事件对象
   */
  const handleInteractionStart = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault()
    const pos = getEventPosition(e)

    // 记录初始位置和状态
    setDragStartY(pos.y)
    setSwipeStartX(pos.x)
    setSwipeStartY(pos.y)
    setIsDragging(true)
    setIsSwipeHorizontal(false)
    setDragOffset(0)

    // 鼠标事件特殊处理
    if ("button" in e) {
      setIsMouseDown(true)
    }
  }

  /**
   * 处理交互移动事件（触摸移动或鼠标移动）
   * @param e 事件对象
   */
  const handleInteractionMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isDragging) return

    const pos = getEventPosition(e)
    const deltaX = pos.x - swipeStartX // 水平位移
    const deltaY = pos.y - swipeStartY // 垂直位移
    const currentOffset = pos.y - dragStartY
    setDragOffset(currentOffset)

    // 判断是否为水平滑动（用于切换周数）
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 15) {
      setIsSwipeHorizontal(true)
    }

    // 如果已展开且为水平滑动，不处理垂直拖拽
    if (isExpanded && isSwipeHorizontal) {
      return
    }

    // 未展开时的向上拖拽逻辑（展开课表）
    if (!isExpanded && !isSwipeHorizontal) {
      const currentY = pos.y
      setDragCurrentY(currentY)
      // 向上拖拽超过30px时展开
      if (dragStartY - currentY > 30) {
        setIsExpanded(true)
        setIsDragging(false)
        setIsMouseDown(false)
      }
    }

    // 已展开时的向下拖拽逻辑（流畅平滑收回）
    if (isExpanded && !isSwipeHorizontal) {
      const currentY = pos.y
      setDragCurrentY(currentY)

      // 检查是否在可拖拽区域（页面上三分之一的部分）
      const maxDragArea = window.innerHeight / 3
      if (dragStartY <= maxDragArea) {
        const deltaY = currentY - dragStartY
        // 只要有向下拖拽动作，就流畅平滑地收回课表
        if (deltaY > 0) {
          // 使用缓动函数让收回更加平滑
          const smoothOffset = Math.pow(deltaY / 100, 0.8) * 100
          setDragOffset(smoothOffset)
        }
      }
    }
  }

  /**
   * 处理交互结束事件（触摸结束或鼠标释放）
   * @param e 事件对象
   */
  const handleInteractionEnd = (e: React.TouchEvent | React.MouseEvent) => {
    // 处理水平滑动切换周数
    if (isSwipeHorizontal && isExpanded) {
      const pos = getEventEndPosition(e)
      const deltaX = pos.x - swipeStartX

      // 滑动距离超过50px才触发切换
      if (Math.abs(deltaX) > 50) {
        if (deltaX > 0) {
          // 向右滑动：前一周或切换到整学期视图
          if (currentWeek === 1 && !isSemesterView) {
            setIsSemesterView(true)
          } else if (!isSemesterView && currentWeek > 1) {
            setCurrentWeek((prev) => prev - 1)
          }
        } else {
          // 向左滑动：后一周或从整学期视图切换回周视图
          if (!isSemesterView && currentWeek < totalWeeks) {
            setCurrentWeek((prev) => prev + 1)
          } else if (isSemesterView) {
            setIsSemesterView(false)
            setCurrentWeek(1)
          }
        }
      }
    }

    // 处理垂直拖拽收起逻辑
    if (isExpanded && !isSwipeHorizontal && isDragging) {
      const deltaY = dragCurrentY - dragStartY
      const maxDragArea = window.innerHeight / 3

      // 只有从可拖拽区域开始的拖拽才处理
      if (dragStartY <= maxDragArea) {
        // 只要有向下拖拽动作，就完全收起课表
        if (deltaY > 10) {
          setIsExpanded(false)
        }
      }
    }

    // 重置所有拖拽状态
    setIsDragging(false)
    setDragCurrentY(0)
    setIsSwipeHorizontal(false)
    setIsMouseDown(false)
    setDragOffset(0)
  }

  /**
   * 处理详情页交互开始事件
   * @param e 事件对象
   */
  const handleDetailInteractionStart = (e: React.TouchEvent | React.MouseEvent) => {
    const pos = getEventPosition(e)
    setDetailDragStartY(pos.y)
    setIsDetailDragging(true)
  }

  /**
   * 处理详情页交互移动事件
   * @param e 事件对象
   */
  const handleDetailInteractionMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isDetailDragging) return

    const pos = getEventPosition(e)
    const currentY = pos.y
    const deltaY = currentY - detailDragStartY
    setDetailDragCurrentY(currentY)

    // 向下滑动超过30px时关闭详情页（降低阈值，更敏感）
    if (deltaY > 30) {
      setShowCourseDetail(false)
      setShowScheduleDetail(false)
      setIsDetailDragging(false)
      setSelectedCourse(null)
      setSelectedSchedule(null)
    }
  }

  /**
   * 处理详情页交互结束事件
   */
  const handleDetailInteractionEnd = () => {
    setIsDetailDragging(false)
    setDetailDragCurrentY(0)
  }

  /**
   * 处理时间槽点击事件
   * @param day 星期几
   * @param time 节次
   */
  const handleSlotClick = (day: number, time: number) => {
    // 整学期视图不允许添加行程
    if (isSemesterView) return

    // 检查是否有现有课程或行程
    const existingCourse = courses.find((c) => c.day === day && c.startTime <= time && c.endTime >= time)
    const existingSchedule = schedules.find((s) => s.day === day && s.startTime <= time && s.endTime >= time)

    // 如果有课程，显示课程详情
    if (existingCourse) {
      setSelectedCourse(existingCourse)
      setShowCourseDetail(true)
      return
    }

    // 如果有行程，显示行程详情
    if (existingSchedule) {
      setSelectedSchedule(existingSchedule)
      setShowScheduleDetail(true)
      return
    }

    // 空白时间槽，进入添加行程模式
    setSelectedSlot({ day, time })
    setTimeSelections([{ day, startTime: time, endTime: time }])
    setCurrentView("addSchedule")
    setScheduleForm({ title: "", content: "", step: 1 })
    setEditingSchedule(null)
  }

  /**
   * 检查指定时间槽是否为空白（没有课程或行程）
   * @param day 星期几
   * @param time 节次
   * @returns 是否为空白时间槽
   */
  const isEmptySlot = (day: number, time: number) => {
    const existingCourse = courses.find((c) => c.day === day && c.startTime <= time && c.endTime >= time)
    const existingSchedule = schedules.find((s) => s.day === day && s.startTime <= time && s.endTime >= time)
    return !existingCourse && !existingSchedule && !isSemesterView
  }

  // ==================== 行程管理函数 ====================

  /**
   * 处理行程提交
   * 根据当前步骤执行不同操作
   */
  const handleScheduleSubmit = () => {
    if (scheduleForm.step === 1) {
      // 第一步：验证标题并进入下一步
      if (!scheduleForm.title.trim()) {
        setToastMessage("掌友，标题不能为空哟！")
        setShowToast(true)
        setTimeout(() => {
          setShowToast(false)
        }, 2000)
        return
      }
      setScheduleForm((prev) => ({ ...prev, step: 2 }))
    } else if (scheduleForm.step === 2) {
      // 第二步：验证内容并进入下一步
      if (!scheduleForm.content.trim()) return
      setScheduleForm((prev) => ({ ...prev, step: 3 }))
    } else if (scheduleForm.step === 3) {
      // 第三步：创建或更新行程

      // 检查时间冲突
      let hasConflict = false
      for (const selection of timeSelections) {
        for (let time = Math.floor(selection.startTime); time <= Math.floor(selection.endTime); time++) {
          // 检查是否与现有课程冲突
          const conflictCourse = courses.find(
            (c) => c.day === selection.day && c.startTime <= time && c.endTime >= time,
          )

          // 检查是否与现有行程冲突（编辑模式下排除自己）
          const conflictSchedule = schedules.find(
            (s) =>
              s.id !== (editingSchedule?.id || -1) &&
              s.day === selection.day &&
              s.startTime <= time &&
              s.endTime >= time,
          )

          if (conflictCourse || conflictSchedule) {
            hasConflict = true
            break
          }
        }
        if (hasConflict) break
      }

      // 如果没有冲突，保存数据
      if (!hasConflict) {
        const newSchedules = timeSelections.map((selection, index) => ({
          id: editingSchedule ? editingSchedule.id : Date.now() + index,
          title: scheduleForm.title,
          content: scheduleForm.content,
          day: selection.day,
          startTime: Math.floor(selection.startTime),
          endTime: Math.floor(selection.endTime),
          type: "schedule",
          color: "#F0F0F0",
          isReminder: false,
          isTodo: true,
          createTime: editingSchedule ? editingSchedule.createTime : new Date().toISOString(),
          updateTime: new Date().toISOString(),
          weekNumber: selectedWeekForSchedule,
          weeks: selectedWeekForSchedule === 0 ? "整学期" : `第${WEEK_NAMES[selectedWeekForSchedule - 1]}周`,
        }))

        if (editingSchedule) {
          // 编辑模式：更新现有行程
          setSchedules((prev) => prev.map((s) => (s.id === editingSchedule.id ? newSchedules[0] : s)))
          const existingSchedules = JSON.parse(localStorage.getItem("userSchedules") || "[]")
          const updatedSchedules = existingSchedules.map((s: Schedule) =>
            s.id === editingSchedule.id ? newSchedules[0] : s,
          )
          localStorage.setItem("userSchedules", JSON.stringify(updatedSchedules))
        } else {
          // 新建模式：添加新行程
          setSchedules((prev) => [...prev, ...newSchedules])
          const existingSchedules = JSON.parse(localStorage.getItem("userSchedules") || "[]")
          const updatedSchedules = [...existingSchedules, ...newSchedules]
          localStorage.setItem("userSchedules", JSON.stringify(updatedSchedules))
        }
      }

      // 重置状态并返回主界面（无论是否冲突都执行）
      setCurrentView("schedule")
      setSelectedSlot(null)
      setScheduleForm({ title: "", content: "", step: 1 })
      setTimeSelections([{ day: 1, startTime: 1, endTime: 1 }])
      setEditingSchedule(null)

      // 显示相应的提示信息
      if (hasConflict) {
        setToastMessage("时间冲突，添加失败")
      } else {
        setToastMessage("添加成功")
      }
      setShowToast(true)
      setTimeout(() => {
        setShowToast(false)
      }, 2000)
    }
  }

  /**
   * 删除指定行程
   * @param scheduleId 行程ID
   */
  const deleteSchedule = (scheduleId: number) => {
    // 从当前状态中删除
    setSchedules((prev) => prev.filter((s) => s.id !== scheduleId))

    // 从本地存储中删除
    const existingSchedules = JSON.parse(localStorage.getItem("userSchedules") || "[]")
    const updatedSchedules = existingSchedules.filter((s: Schedule) => s.id !== scheduleId)
    localStorage.setItem("userSchedules", JSON.stringify(updatedSchedules))

    // 关闭详情界面
    setShowScheduleDetail(false)
    setSelectedSchedule(null)

    // 显示删除成功提示
    setToastMessage("删除成功")
    setShowToast(true)
    setTimeout(() => {
      setShowToast(false)
    }, 2000)
  }

  /**
   * 编辑指定行程
   * @param schedule 要编辑的行程对象
   */
  const editSchedule = (schedule: Schedule) => {
    setEditingSchedule(schedule)
    setScheduleForm({
      title: schedule.title,
      content: schedule.content,
      step: 3, // 直接跳转到时间选择界面
    })
    setTimeSelections([
      {
        day: schedule.day,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
      },
    ])
    setSelectedWeekForSchedule(schedule.weekNumber || currentWeek)
    setCurrentView("addSchedule")
    setShowScheduleDetail(false)
    setSelectedSchedule(null)
  }

  // ==================== 时间选择器函数 ====================

  /**
   * 添加新的时间选择
   */
  const addTimeSelection = () => {
    const newSelection = { day: 1, startTime: 1, endTime: 1 }
    setTimeSelections((prev) => [...prev, newSelection])
    setCurrentTimeSelectionIndex(timeSelections.length)
    setSelectedDay(1)
    setSelectedStartTime(1)
    setSelectedEndTime(1)
    setShowTimePicker(true)
  }

  /**
   * 删除指定索引的时间选择
   * @param index 要删除的索引
   */
  const removeTimeSelection = (index: number) => {
    const newSelections = timeSelections.filter((_, i) => i !== index)

    // 如果删除后没有时间选择了，设置为整学期
    if (newSelections.length === 0) {
      setSelectedWeekForSchedule(0)
      setTimeSelections([{ day: 1, startTime: 1, endTime: 1 }])
    } else {
      setTimeSelections(newSelections)
    }

    // 调整当前选择索引
    if (index === currentTimeSelectionIndex) {
      setCurrentTimeSelectionIndex(0)
    } else if (index < currentTimeSelectionIndex) {
      setCurrentTimeSelectionIndex(currentTimeSelectionIndex - 1)
    }
  }

  /**
   * 更新指定索引的时间选择
   * @param index 索引
   * @param field 要更新的字段
   * @param value 新值
   */
  const updateTimeSelection = (index: number, field: keyof TimeSelection, value: number) => {
    setTimeSelections((prev) =>
      prev.map((selection, i) => (i === index ? { ...selection, [field]: value } : selection)),
    )
  }

  /**
   * 处理时间选择点击事件
   * @param index 选择的索引
   */
  const handleTimeSelectionClick = (index: number) => {
    setCurrentTimeSelectionIndex(index)
    const selection = timeSelections[index]
    setSelectedDay(selection.day)
    setSelectedStartTime(selection.startTime)
    setSelectedEndTime(selection.endTime)
    setShowTimePicker(true)
  }

  /**
   * 获取时间显示文本
   * @param startTime 开始节次
   * @param endTime 结束节次
   * @returns 时间显示字符串
   */
  const getTimeDisplay = (startTime: number, endTime: number) => {
    if (!timeConfig) return `第${startTime}-${endTime}节`

    const start = timeConfig.periods.find((p) => p.period === startTime)
    const end = timeConfig.periods.find((p) => p.period === endTime)

    if (start && end) {
      return `${start.startTime}-${end.endTime}`
    }
    return `第${startTime}-${endTime}节`
  }

  // ==================== 渲染函数 ====================

  /**
   * 渲染课程块
   * @param course 课程对象
   * @returns JSX元素
   */
  const renderCourseBlock = (course: Course) => {
    const height = (course.endTime - course.startTime + 1) * 60 - 3 // 计算高度，减去间距
    const top = (course.startTime - 1) * 60 + 1.5 // 计算顶部位置，加上间距
    const textColor = getTextColor(course.color) // 获取文字颜色

    return (
      <div
        key={course.id}
        className="absolute rounded-lg p-2 cursor-pointer transition-transform hover:scale-105 shadow-sm flex flex-col justify-between"
        style={{
          backgroundColor: course.color,
          height: `${height}px`,
          top: `${top}px`,
          left: `calc(${(course.day - 1) * 14.28}% + 1.5px)`, // 计算左侧位置，加上间距
          width: `calc(14.28% - 3px)`, // 宽度减去左右间距
        }}
        onClick={() => handleSlotClick(course.day, course.startTime)}
      >
        <div className="text-xs font-medium leading-tight flex-1 break-words" style={{ color: textColor }}>
          {course.shortName || course.name}
        </div>
        <div className="text-xs font-medium mt-1 break-words leading-tight" style={{ color: textColor }}>
          {course.room}
        </div>
      </div>
    )
  }

  /**
   * 渲染行程块
   * @param schedule 行程对象
   * @returns JSX元素
   */
  const renderScheduleBlock = (schedule: Schedule) => {
    const height = (schedule.endTime - schedule.startTime + 1) * 60 - 3 // 计算高度，减去间距
    const top = (schedule.startTime - 1) * 60 + 1.5 // 计算顶部位置，加上间距

    return (
      <div
        key={schedule.id}
        className="absolute rounded-lg p-2 cursor-pointer transition-transform hover:scale-105 overflow-hidden"
        style={{
          // 使用斜纹背景区分用户行程和课程
          background: "repeating-linear-gradient(-45deg, #ffffff, #ffffff 8px, #f0f0f0 8px, #f0f0f0 16px)",
          height: `${height}px`,
          top: `${top}px`,
          left: `calc(${(schedule.day - 1) * 14.28}% + 1.5px)`, // 计算左侧位置，加上间距
          width: `calc(14.28% - 3px)`, // 宽度减去左右间距
        }}
        onClick={() => handleSlotClick(schedule.day, schedule.startTime)}
      >
        <div className="flex flex-col h-full">
          <div className="text-xs font-medium text-gray-800 mb-1 leading-tight truncate">{schedule.title}</div>
          <div className="text-xs text-gray-600 leading-tight truncate flex-1">{schedule.content}</div>
        </div>
      </div>
    )
  }

  /**
   * 轮盘选择器组件
   * 用于时间选择器中的滚动选择
   */
  const WheelPicker = ({
    options,
    selectedValue,
    onSelect,
    getValue,
    getLabel,
  }: {
    options: any[]
    selectedValue: any
    onSelect: (value: any) => void
    getValue: (option: any, index?: number) => any
    getLabel: (option: any) => string
  }) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const [isDraggingInner, setIsDraggingInner] = useState(false)
    const [startYInner, setStartYInner] = useState(0)
    const [scrollTopInner, setScrollTopInner] = useState(0)

    // 自动滚动到选中项
    useEffect(() => {
      if (containerRef.current) {
        const selectedIndex = options.findIndex((option, index) => getValue(option, index) === selectedValue)
        containerRef.current.scrollTop = selectedIndex * 48 - 96 // 48px每项，居中显示
      }
    }, [selectedValue, options, getValue])

    // 处理滚动事件，自动选择最近的选项
    const handleScrollInner = () => {
      if (containerRef.current && !isDraggingInner) {
        const scrollTop = containerRef.current.scrollTop
        const itemIndex = Math.round((scrollTop + 96) / 48)
        const clampedIndex = Math.max(0, Math.min(itemIndex, options.length - 1))
        const selectedOption = options[clampedIndex]
        if (selectedOption && getValue(selectedOption, clampedIndex) !== selectedValue) {
          onSelect(getValue(selectedOption, clampedIndex))
        }
      }
    }

    // 处理滚动结束，自动对齐到最近的选项
    const handleScrollEnd = () => {
      if (containerRef.current) {
        const scrollTop = containerRef.current.scrollTop
        const itemIndex = Math.round((scrollTop + 96) / 48)
        const clampedIndex = Math.max(0, Math.min(itemIndex, options.length - 1))
        const targetScrollTop = clampedIndex * 48 - 96

        // 平滑滚动到目标位置
        containerRef.current.scrollTo({
          top: targetScrollTop,
          behavior: 'smooth'
        })

        // 更新选中项
        const selectedOption = options[clampedIndex]
        if (selectedOption && getValue(selectedOption, clampedIndex) !== selectedValue) {
          onSelect(getValue(selectedOption, clampedIndex))
        }
      }
    }

    // 拖拽开始
    const handlePickerInteractionStart = (e: React.TouchEvent | React.MouseEvent) => {
      e.preventDefault()
      setIsDraggingInner(true)
      const pos = getEventPosition(e)
      setStartYInner(pos.y)
      setScrollTopInner(containerRef.current?.scrollTop || 0)
    }

    // 拖拽移动
    const handlePickerInteractionMove = (e: React.TouchEvent | React.MouseEvent) => {
      if (!isDraggingInner || !containerRef.current) return
      e.preventDefault()
      const pos = getEventPosition(e)
      const deltaY = pos.y - startYInner
      containerRef.current.scrollTop = scrollTopInner - deltaY
    }

    // 拖拽结束
    const handlePickerInteractionEnd = () => {
      setIsDraggingInner(false)
      // 不自动对齐，让用户手动选择
    }

    return (
      <div className="flex flex-col items-center flex-1 relative">
        <div
          ref={containerRef}
          className="h-48 overflow-y-auto scrollbar-hide relative"
          onScroll={handleScrollInner}
          onTouchStart={handlePickerInteractionStart}
          onTouchMove={handlePickerInteractionMove}
          onTouchEnd={handlePickerInteractionEnd}
          onMouseDown={handlePickerInteractionStart}
          onMouseMove={handlePickerInteractionMove}
          onMouseUp={handlePickerInteractionEnd}
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            scrollBehavior: isDraggingInner ? "auto" : "smooth"
          }}
        >
          <div className="py-24">
            {options.map((option, index) => {
              const value = getValue(option, index)
              const isSelected = value === selectedValue
              return (
                <div
                  key={index}
                  className={`h-12 flex items-center justify-center text-sm cursor-pointer relative transition-colors duration-200`}
                  style={{
                    color: isSelected ? "#3B82F6" : "#374151",
                    fontWeight: isSelected ? "600" : "400"
                  }}
                  onClick={() => onSelect(value)}
                >
                  {getLabel(option)}
                </div>
              )
            })}
          </div>
        </div>
        {/* 选中指示线 */}
        <div className="absolute top-1/2 left-0 right-0 pointer-events-none transform -translate-y-1/2">
          <div className="h-0.5 bg-blue-500"></div>
        </div>
      </div>
    )
  }

  /**
   * 渲染时间选择器
   * @returns JSX元素或null
   */
  const renderTimePicker = () => {
    if (!showTimePicker) return null

    return (
      <div className="fixed inset-0 z-50 flex items-end">
        <div className="absolute inset-0 bg-black bg-opacity-30" onClick={() => setShowTimePicker(false)} />
        <div className="relative w-full bg-white rounded-t-3xl p-6 max-h-[60vh] overflow-hidden mx-auto max-w-md">
          <div className="flex justify-center mb-6">
            <div className="w-12 h-1 bg-gray-300 rounded-full" />
          </div>

          <div className="grid grid-cols-3 gap-4 h-48 overflow-hidden relative">
            {/* 星期选择 */}
            <WheelPicker
              options={WEEK_DAYS}
              selectedValue={selectedDay}
              onSelect={setSelectedDay}
              getValue={(_, index) => index + 1}
              getLabel={(day) => day}
            />
            {/* 开始时间选择 */}
            <WheelPicker
              options={TIME_OPTIONS.filter((option) => {
                const value = getTimeValue(option)
                return value !== 4.5 && value !== 8.5 // 过滤掉中午和傍晚
              })}
              selectedValue={selectedStartTime}
              onSelect={setSelectedStartTime}
              getValue={(option) => getTimeValue(option)}
              getLabel={(option) => option}
            />
            {/* 结束时间选择 */}
            <WheelPicker
              options={TIME_OPTIONS.filter((option) => {
                const value = getTimeValue(option)
                return value !== 4.5 && value !== 8.5 // 过滤掉中午和傍晚
              })}
              selectedValue={selectedEndTime}
              onSelect={setSelectedEndTime}
              getValue={(option) => getTimeValue(option)}
              getLabel={(option) => option}
            />
          </div>

          <button
            className="w-full bg-blue-600 text-white py-4 rounded-2xl mt-6 font-medium text-lg cursor-pointer flex items-center justify-center shadow-lg transition-transform hover:scale-105"
            onClick={() => {
              updateTimeSelection(currentTimeSelectionIndex, "day", selectedDay)
              updateTimeSelection(currentTimeSelectionIndex, "startTime", selectedStartTime)
              updateTimeSelection(currentTimeSelectionIndex, "endTime", selectedEndTime)
              setShowTimePicker(false)
            }}
          >
            确定
          </button>
        </div>
      </div>
    )
  }

  /**
   * 渲染周数选择器
   * @returns JSX元素或null
   */
  const renderWeekPicker = () => {
    if (!showWeekPicker) return null

    const weeks = Array.from({ length: totalWeeks }, (_, i) => i + 1)
    const allOptions = [
      { id: 0, label: "整学期" },
      ...weeks.map((week) => ({
        id: week,
        label: `第${WEEK_NAMES[week - 1]}周`,
      })),
    ]

    return (
      <div className="fixed inset-0 z-50 flex items-end">
        <div className="absolute inset-0 bg-black bg-opacity-30" onClick={() => setShowWeekPicker(false)} />
        <div
          className="relative w-full bg-white rounded-t-3xl overflow-hidden mx-auto max-w-md"
          style={{ height: "60vh" }}
        >
          <div className="flex justify-center pt-4 pb-2">
            <div className="w-12 h-1 bg-gray-300 rounded-full" />
          </div>
          <div className="px-6 py-4">
            <ChevronLeft className="w-6 h-6 text-gray-700 cursor-pointer" onClick={() => setShowWeekPicker(false)} />
          </div>
          <div className="px-6 flex-1 overflow-y-auto pb-6">
            <div className="grid grid-cols-4 gap-3">
              {allOptions.map((option) => (
                <button
                  key={option.id}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors ${selectedWeekForSchedule === option.id
                    ? "bg-orange-100 text-orange-600 border border-orange-200"
                    : "bg-gray-100"
                    }`}
                  style={{ color: selectedWeekForSchedule === option.id ? undefined : "#112C57" }}
                  onClick={() => setSelectedWeekForSchedule(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div className="px-6 pb-6">
            <button
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-medium text-lg"
              onClick={() => setShowWeekPicker(false)}
            >
              确定
            </button>
          </div>
        </div>
      </div>
    )
  }

  /**
   * 渲染课程详情弹出层
   * @returns JSX元素或null
   */
  const renderCourseDetailPopup = () => {
    if (!showCourseDetail || !selectedCourse) return null

    return (
      <div className="fixed inset-0 z-50 flex items-end">
        <div className="absolute inset-0 bg-black bg-opacity-30" onClick={() => setShowCourseDetail(false)} />
        <div
          className="relative w-full bg-white rounded-t-3xl overflow-hidden shadow-lg mx-auto max-w-md transition-transform duration-200"
          style={{
            height: "25vh",
            transform: isDetailDragging ? `translateY(${Math.max(0, detailDragCurrentY - detailDragStartY)}px)` : "translateY(0)"
          }}
          onTouchStart={handleDetailInteractionStart}
          onTouchMove={handleDetailInteractionMove}
          onTouchEnd={handleDetailInteractionEnd}
          onMouseDown={handleDetailInteractionStart}
          onMouseMove={handleDetailInteractionMove}
          onMouseUp={handleDetailInteractionEnd}
        >
          <div className="px-6 pt-6 pb-6 flex-1 overflow-y-auto">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">{selectedCourse.name}</h3>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-sm text-gray-600">{selectedCourse.room}</span>
              <span className="text-sm text-gray-500">{selectedCourse.teacher}</span>
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">周期</span>
                <span className="text-sm text-gray-800 font-medium">{selectedCourse.weeks}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">时间</span>
                <span className="text-sm text-gray-800 font-medium">
                  {WEEK_DAYS[selectedCourse.day - 1]} {getTimeDisplay(selectedCourse.startTime, selectedCourse.endTime)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">课程类型</span>
                <span className="text-sm text-gray-800 font-medium">{selectedCourse.courseType || "必修"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  /**
   * 渲染行程详情弹出层
   * @returns JSX元素或null
   */
  const renderScheduleDetailPopup = () => {
    if (!showScheduleDetail || !selectedSchedule) return null

    return (
      <div className="fixed inset-0 z-50 flex items-end">
        <div className="absolute inset-0 bg-black bg-opacity-30" onClick={() => setShowScheduleDetail(false)} />
        <div
          className="relative w-full bg-white rounded-t-3xl overflow-hidden shadow-lg mx-auto max-w-md transition-transform duration-200"
          style={{
            height: "25vh",
            transform: isDetailDragging ? `translateY(${Math.max(0, detailDragCurrentY - detailDragStartY)}px)` : "translateY(0)"
          }}
          onTouchStart={handleDetailInteractionStart}
          onTouchMove={handleDetailInteractionMove}
          onTouchEnd={handleDetailInteractionEnd}
          onMouseDown={handleDetailInteractionStart}
          onMouseMove={handleDetailInteractionMove}
          onMouseUp={handleDetailInteractionEnd}
        >
          <div className="px-6 pt-6 pb-6 flex-1 overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-gray-900">{selectedSchedule.title}</h3>
              <div className="flex gap-3">
                <button
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors"
                  onClick={() => deleteSchedule(selectedSchedule.id)}
                >
                  删除
                </button>
                <button
                  className="px-4 py-2 bg-blue-600 text-white rounded-full text-sm font-medium hover:bg-blue-700 transition-colors"
                  onClick={() => editSchedule(selectedSchedule)}
                >
                  修改
                </button>
              </div>
            </div>
            <div className="text-gray-600 text-base mb-6">
              {selectedSchedule.weeks} {WEEK_DAYS[selectedSchedule.day - 1]}{" "}
              {getTimeDisplay(selectedSchedule.startTime, selectedSchedule.endTime)}
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-3">行程内容</h4>
            <div className="text-gray-800 text-base leading-relaxed">{selectedSchedule.content || "暂无内容"}</div>
          </div>
        </div>
      </div>
    )
  }

  // ==================== 主界面渲染 ====================

  /**
   * 添加行程界面
   * 包含三个步骤：标题输入、内容输入、时间选择
   */
  if (currentView === "addSchedule") {
    return (
      <div className="min-h-screen bg-white p-5 md:bg-gradient-to-br md:from-slate-50 md:to-blue-50 flex flex-col relative overflow-hidden">
        <style jsx>{`
          @keyframes breathe {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.1); opacity: 0.8; }
          }
          .breathe-animation {
            animation: breathe 3s ease-in-out infinite;
          }
        `}</style>
        {/* 移动端装饰性圆形 */}
        <div className="md:hidden absolute top-0 right-0 w-40 h-40 bg-[#DFE6FF] rounded-bl-full opacity-100 breathe-animation"></div>
        <div className="md:hidden absolute bottom-20 -left-20 w-40 h-40 bg-[#DFE6FF] rounded-r-full opacity-100 breathe-animation"></div>
        <div className="md:hidden absolute right-8 w-12 h-12 bg-[#DFE6FF] rounded-full opacity-100 breathe-animation" style={{ bottom: "329px" }}></div>
        <div className="md:hidden absolute bottom-60 left-28 w-4 h-4 bg-[#DFE6FF] rounded-full opacity-100 breathe-animation"></div>

        <div className="w-full max-w-md mx-auto flex-1 flex flex-col md:bg-white md:rounded-3xl md:p-6 md:shadow-lg relative z-10 md:overflow-hidden">
          {/* Web端装饰性圆形 */}
          <div className="hidden md:block absolute top-0 right-0 w-40 h-40 bg-[#DFE6FF] rounded-bl-full opacity-100 breathe-animation"></div>
          <div className="hidden md:block absolute bottom-20 -left-20 w-40 h-40 bg-[#DFE6FF] rounded-r-full opacity-100 breathe-animation"></div>
          <div className="hidden md:block absolute right-8 w-12 h-12 bg-[#DFE6FF] rounded-full opacity-100 breathe-animation" style={{ bottom: "329px" }}></div>
          <div className="hidden md:block absolute bottom-60 left-28 w-4 h-4 bg-[#DFE6FF] rounded-full opacity-100 breathe-animation"></div>

          {/* 返回按钮 */}
          <div className="mb-10 relative z-50">
            <button
              className="p-2 text-gray-700 cursor-pointer hover:bg-gray-100 rounded-full transition-colors"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setCurrentView("schedule")
              }}
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-center -mt-40">
            {/* 第一步：标题输入 */}
            {scheduleForm.step === 1 && (
              <>
                <h2 className="text-4xl text-gray-800 mb-4 leading-tight">
                  {editingSchedule ? "修改行程标题" : (
                    <>
                      为你的行程添加<br />一个标题
                    </>
                  )}
                </h2>
                <input
                  type="text"
                  className="w-full h-12 border-none p-3 text-base text-gray-800 mb-2 outline-none"
                  style={{
                    backgroundColor: "#EEF5FD",
                    borderRadius: "9999px",
                    caretColor: "#798EF9"
                  }}
                  value={scheduleForm.title}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, title: e.target.value }))}
                />
                {/* 快速选择按钮 */}
                <div className="grid grid-cols-5 gap-1 mb-10">
                  {SCHEDULE_TYPES.map((type) => (
                    <button
                      key={type}
                      className="border-none rounded-full py-2 px-2 text-xs cursor-pointer transition-all hover:scale-105"
                      style={{ backgroundColor: "#F2F4FF", color: "#8697B2" }}
                      onClick={() => setScheduleForm((prev) => ({ ...prev, title: type }))}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* 第二步：内容输入 */}
            {scheduleForm.step === 2 && (
              <>
                <div className="text-base text-gray-600 mb-4">标题：{scheduleForm.title}</div>
                <h2 className="text-4xl text-gray-800 mb-4 leading-tight">
                  {editingSchedule ? "修改行程内容" : (
                    <>
                      为你的行程添加<br />具体内容
                    </>
                  )}
                </h2>
                <input
                  type="text"
                  className="w-full h-12 border-none p-3 text-base text-gray-800 mb-8 outline-none"
                  style={{
                    backgroundColor: "#EEF5FD",
                    borderRadius: "9999px",
                    caretColor: "#798EF9"
                  }}
                  value={scheduleForm.content}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, content: e.target.value }))}
                />
              </>
            )}

            {/* 第三步：时间和周数选择 */}
            {scheduleForm.step === 3 && (
              <>
                {/* 标题编辑 */}
                <div className="mb-2">
                  <input
                    type="text"
                    className="w-full border-none p-3 text-4xl text-gray-800 outline-none"
                    style={{ borderRadius: "9999px" }}
                    value={scheduleForm.title}
                    onChange={(e) => setScheduleForm((prev) => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                {/* 内容编辑 */}
                <div className="mb-4">
                  <input
                    type="text"
                    className="w-full h-12 border-none p-3 text-base text-gray-800 outline-none"
                    style={{ backgroundColor: "#EEF5FD", borderRadius: "9999px" }}
                    value={scheduleForm.content}
                    onChange={(e) => setScheduleForm((prev) => ({ ...prev, content: e.target.value }))}
                  />
                </div>

                {/* 周数选择 */}
                <div
                  className="px-4 py-2 text-sm mb-4 cursor-pointer w-fit"
                  style={{
                    backgroundColor: "#EEF5FD",
                    borderRadius: "9999px",
                    color: "#112C57"
                  }}
                  onClick={() => setShowWeekPicker(true)}
                >
                  {selectedWeekForSchedule === 0 ? "整学期" : `第${WEEK_NAMES[selectedWeekForSchedule - 1]}周`}
                </div>

                {/* 时间选择列表 */}
                <div className="mb-4">
                  <div className="flex flex-wrap gap-2">
                    {timeSelections.map((selection, index) => (
                      <div
                        key={index}
                        className="px-3 py-2 text-sm text-gray-800 flex items-center gap-2 cursor-pointer relative"
                        style={{
                          backgroundColor: "#EEF5FD",
                          borderRadius: "9999px"
                        }}
                        onClick={() => handleTimeSelectionClick(index)}
                      >
                        <span>
                          {WEEK_DAYS[selection.day - 1]} {getTimeOption(selection.startTime)}
                          {selection.startTime !== selection.endTime && ` - ${getTimeOption(selection.endTime)}`}
                        </span>
                        {/* 删除按钮 */}
                        <button
                          className="absolute -top-2 -right-2 text-white border-none rounded-full w-6 h-6 flex items-center justify-center cursor-pointer text-base font-bold shadow-md transition-colors"
                          style={{ background: "linear-gradient(to top, #2A21D1, #5C5DF6)" }}
                          onClick={(e) => {
                            e.stopPropagation()
                            removeTimeSelection(index)
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {/* 添加时间按钮 */}
                    <button
                      className="border-none w-10 h-10 cursor-pointer flex items-center justify-center"
                      style={{
                        borderRadius: "50%",
                        color: "#ABBCD8",
                        fontSize: "40px"
                      }}
                      onClick={addTimeSelection}
                    >
                      ⊕
                    </button>
                  </div>
                </div>

                {/* 提醒和待办设置（暂时为静态显示） */}
                <div className="px-4 py-2 text-sm text-gray-800 mb-4 text-center w-fit" style={{ backgroundColor: "#EEF5FD", borderRadius: "9999px" }}>不提醒</div>
                <div className="px-4 py-2 text-sm text-gray-800 mb-4 text-center w-fit" style={{ backgroundColor: "#EEF5FD", borderRadius: "9999px" }}>加入待办</div>
              </>
            )}
          </div>

          {/* 提交按钮 */}
          <button
            className="fixed bottom-20 right-1/2 transform translate-x-1/2 w-16 h-16 border-none rounded-2xl text-white cursor-pointer flex items-center justify-center shadow-lg transition-transform hover:scale-105"
            style={{ background: "linear-gradient(to top, #2A21D1, #5C5DF6)" }}
            onClick={handleScheduleSubmit}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {/* 弹出层 */}
          {renderTimePicker()}
          {renderWeekPicker()}

          {/* 成功提示弹窗 */}
          {showToast && (
            <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-[60] animate-fade-in-out">
              <div className="text-white px-6 py-3 shadow-lg" style={{ backgroundColor: "#2A4D83", borderRadius: "9999px" }}>
                <span className="text-sm font-medium">{toastMessage}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ==================== 主课表界面 ====================

  const { dates: currentDates, month: currentMonth } = getWeekDates(currentWeek)

  // 检查是否为空周（第18-21周且没有课程）
  const isEmptyWeek =
    !isSemesterView && currentWeek >= 18 && currentWeek <= 21 && courses.length === 0 && schedules.length === 0

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 relative overflow-hidden font-sans shadow-inner"
      ref={containerRef}
    >
      {/* 响应式容器 */}
      <div className="w-full max-w-md mx-auto relative h-screen">
        {/* 背景遮罩层 */}
        <div className="absolute bottom-0 left-0 right-0 h-full z-10 bg-[rgba(248,249,253,1)]" />

        {/* 主课表容器 */}
        <div
          className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 ${isExpanded ? "translate-y-0" : "translate-y-[calc(100%-120px)]"
            }`}
          style={{
            boxShadow: "0 -8px 25px -5px rgba(0, 0, 0, 0.1), 0 -10px 10px -5px rgba(0, 0, 0, 0.04)",
            transform: isDragging && isExpanded ? `translateY(${Math.max(0, dragOffset)}px)` : isExpanded ? "translateY(0)" : "translateY(calc(100% - 120px))",
            transition: isDragging ? "none" : "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          {/* 拖拽手柄区域 */}
          <div
            className="p-4 text-center cursor-grab select-none relative active:cursor-grabbing"
            style={{ boxShadow: "0 -2px 4px -1px rgba(0, 0, 0, 0.03)" }}
            onTouchStart={handleInteractionStart}
            onTouchMove={handleInteractionMove}
            onTouchEnd={handleInteractionEnd}
            onMouseDown={handleInteractionStart}
            onMouseMove={handleInteractionMove}
            onMouseUp={handleInteractionEnd}
          >
            <div className="w-10 h-1 rounded-sm mx-auto mb-3 bg-[rgba(225,237,251,1)]"></div>
            {!isExpanded && <div className="text-sm opacity-80 text-[rgba(66,96,144,1)] font-medium">享受假期吧~</div>}
          </div>

          {/* 展开后的课表内容 */}
          {isExpanded && (
            <div
              className="px-4 pb-4 h-[calc(100vh-80px)] overflow-y-auto transition-all duration-500 ease-in-out"
              onTouchStart={handleInteractionStart}
              onTouchMove={handleInteractionMove}
              onTouchEnd={handleInteractionEnd}
              onMouseDown={handleInteractionStart}
              onMouseMove={handleInteractionMove}
              onMouseUp={handleInteractionEnd}
            >
              {/* 头部信息 */}
              <div className="mb-5">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-2xl font-semibold" style={{ color: "#112C57" }}>
                    {isSemesterView ? "整学期" : `第${WEEK_NAMES[currentWeek - 1]}周`}
                  </span>
                  {!isSemesterView && (
                    <button
                      className="text-white border-none rounded-full px-4 py-2 text-sm cursor-pointer transition-all hover:scale-105"
                      style={{
                        background: "linear-gradient(to right, rgba(43,34,211,0.9), rgba(43,34,211,0.7))"
                      }}
                      onClick={() => setIsSemesterView(true)}
                    >
                      回到本周
                    </button>
                  )}
                </div>

                {/* 日期显示 */}
                <div className="flex items-start gap-4">
                  {!isSemesterView && (
                    <div className="text-lg font-medium text-gray-800 w-10 pt-2">{currentMonth}月</div>
                  )}
                  {isSemesterView && <div className="w-10 pt-2"></div>}
                  <div className="flex flex-1 gap-0.5">
                    {WEEK_DAYS.map((day, index) => (
                      <div key={day} className="flex-1 text-center">
                        <div className="text-sm text-gray-600 mb-1">{day}</div>
                        {!isSemesterView && <div className="text-sm text-gray-500">{currentDates[index]}</div>}
                        {isSemesterView && <div className="h-4"></div>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 课表网格 */}
              <div className="flex gap-4 relative">
                {/* 时间轴 */}
                <div className="w-10 flex flex-col">
                  {TIME_SLOTS.map((time) => (
                    <div key={time} className="h-[60px] flex items-center justify-center text-sm text-gray-600">
                      {time}
                    </div>
                  ))}
                </div>

                {/* 课表主体 */}
                <div className="flex-1 relative h-[720px]">
                  {/* 空周状态显示 */}
                  {isEmptyWeek ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <img src="/images/empty-schedule.jpg" alt="一片寂静" className="w-full h-full object-contain" />
                    </div>
                  ) : (
                    <>
                      {/* 网格背景 */}
                      <div className="absolute inset-0 grid grid-cols-7 grid-rows-12 gap-px">
                        {TIME_SLOTS.map((time) =>
                          WEEK_DAYS.map((_, dayIndex) => {
                            const isEmpty = isEmptySlot(dayIndex + 1, time)
                            return (
                              <div
                                key={`${dayIndex}-${time}`}
                                className={`bg-transparent cursor-pointer transition-all duration-200 relative group ${isSemesterView
                                  ? "cursor-default hover:bg-transparent"
                                  : isEmpty
                                    ? "hover:bg-[#E9ECF1] hover:rounded-lg"
                                    : "hover:bg-blue-50"
                                  }`}
                                onClick={() => handleSlotClick(dayIndex + 1, time)}
                              >
                                {/* 添加日程的⊕符号 */}
                                {isEmpty && (
                                  <div className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                    <span className="text-white text-4xl font-bold leading-none transform -translate-y-0.5">⊕</span>
                                  </div>
                                )}
                              </div>
                            )
                          }),
                        )}
                      </div>


                      {/* 课程块渲染 */}
                      {courses.map(renderCourseBlock)}
                      {/* 行程块渲染 */}
                      {schedules.map(renderScheduleBlock)}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 弹出层 */}
        {renderCourseDetailPopup()}
        {renderScheduleDetailPopup()}

        {/* 成功提示弹窗 */}
        {showToast && (
          <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-[60] animate-fade-in-out">
            <div className="text-white px-6 py-3 shadow-lg" style={{ backgroundColor: "#2A4D83", borderRadius: "9999px" }}>
              <span className="text-sm font-medium">{toastMessage}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * 页面主组件
 * 导出默认组件供Next.js使用
 */
import { mockSemesterData } from "@/lib/mock-data"

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <ScheduleApp initialSemester={mockSemesterData} />
    </main>
  )
}
