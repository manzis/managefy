-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: May 23, 2026 at 07:50 AM
-- Server version: 10.4.28-MariaDB
-- PHP Version: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `managefy`
--

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `task_id` int(11) DEFAULT NULL,
  `type` enum('task','other') NOT NULL,
  `content` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`content`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `task_id`, `type`, `content`, `created_at`) VALUES
(5, 34, 'task', '{\"user\":\"Pneumotech\",\"message\":\"assigned you a task\",\"task\":\"Whole website Refactoring and Redesignning\"}', '2025-07-05 17:10:26');

-- --------------------------------------------------------

--
-- Table structure for table `notification_recipients`
--

CREATE TABLE `notification_recipients` (
  `id` int(11) NOT NULL,
  `notification_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `is_read` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notification_recipients`
--

INSERT INTO `notification_recipients` (`id`, `notification_id`, `user_id`, `is_read`) VALUES
(5, 5, 20, 1);

-- --------------------------------------------------------

--
-- Table structure for table `projects`
--

CREATE TABLE `projects` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `space_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `image_path` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `projects`
--

INSERT INTO `projects` (`id`, `name`, `description`, `space_id`, `created_at`, `updated_at`, `image_path`) VALUES
(14, 'LCC Stuffs', '', 64, '2025-05-24 19:52:18', '2025-05-24 19:52:18', NULL),
(17, 'New One', '<p>Just a normal project</p>', 71, '2025-06-22 05:32:11', '2025-06-22 05:32:11', '/uploads/4fbea8a1-cc09-4c79-9d48-09381f9d3641-Augmented Reality 1.png'),
(20, 'Shankharnagar Khanepani', '', 64, '2025-06-29 02:55:26', '2025-06-29 02:55:26', NULL),
(22, 'Project Australia Humid', '<p>kjfhljahjahfkjahfkjakjf</p>', 64, '2025-06-30 09:03:37', '2025-06-30 09:03:37', NULL),
(23, 'Jaikuti Khanepani', '<p>This project belong to jaikuti khanepani</p>', 78, '2025-07-03 03:13:43', '2025-07-03 03:13:43', '/uploads/7d1c3a3d-eb10-4d44-b331-756b84d4dbbb-Screenshot 2025-07-03 at 12.24.37 AM.png');

-- --------------------------------------------------------

--
-- Table structure for table `spaces`
--

CREATE TABLE `spaces` (
  `id` int(11) NOT NULL,
  `label` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `spaces`
--

INSERT INTO `spaces` (`id`, `label`, `created_at`, `updated_at`) VALUES
(64, 'Pneumotech Space', '2025-05-20 15:00:51', '2025-05-20 15:00:51'),
(71, 'Helloworld', '2025-05-30 15:11:29', '2025-05-30 15:11:29'),
(78, 'Lumbini City Space', '2025-07-03 03:12:28', '2025-07-03 03:12:28');

-- --------------------------------------------------------

--
-- Table structure for table `tasks`
--

CREATE TABLE `tasks` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `status` varchar(50) DEFAULT NULL,
  `priority` varchar(50) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `project_id` int(11) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `approval` enum('Approved','Pending','Rejected') NOT NULL DEFAULT 'Pending'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `tasks`
--

INSERT INTO `tasks` (`id`, `name`, `description`, `status`, `priority`, `start_date`, `end_date`, `project_id`, `created_at`, `updated_at`, `approval`) VALUES
(24, 'LCC Banner Design', '<h2>sdfsdfsdsdfsdf</h2><ul><li><p>fdsfsd</p></li><li><p>sdf</p></li><li><p>sdfsdf</p></li><li><p>dsfsdf</p></li><li><p>sdfsd</p></li><li><p>fsdf</p></li><li><p>sdfsd</p></li><li><p>fsd</p></li><li><p>fsd</p></li><li><p>fs</p></li><li><p>dfsd</p></li><li><p>fsd</p></li><li><p></p></li></ul>', 'In Progress', 'Low', '2025-05-29', '2025-07-02', 14, '2025-05-25 01:39:04', '2025-07-02 07:45:49', 'Pending'),
(25, 'sdsas', '', 'Complete', 'Normal', '2025-05-21', '2025-05-25', 14, '2025-05-25 14:13:48', '2025-05-30 15:20:31', 'Pending'),
(28, 'Crazy Stuff Cook', '<p>Just sth</p>', 'Complete', 'High', '2025-06-22', '2025-06-29', 17, '2025-06-22 11:18:37', '2025-07-01 10:15:00', 'Pending'),
(31, 'Logo Designing', '<p><strong>Key Information</strong></p>', 'Complete', 'Low', '2025-06-29', '2025-06-30', 20, '2025-06-29 08:42:36', '2025-06-30 07:38:13', 'Approved'),
(33, 'Make a Marketing Campaign ', '<p><strong>Key Information</strong></p><ul><li><p>Make Flyer</p></li><li><p>make design</p></li><li><p>make sales </p></li></ul>', 'Complete', 'High', '2025-06-30', '2025-07-04', 22, '2025-06-30 14:55:17', '2025-07-01 10:24:45', 'Pending'),
(34, 'Whole website Refactoring and Redesignning', '<p>fkdshfiuhsj uishfhiudb vsifdug</p>', 'In Progress', 'High', '2025-07-01', '2025-07-03', 23, '2025-07-03 09:01:34', '2025-09-03 11:45:42', 'Approved');

-- --------------------------------------------------------

--
-- Table structure for table `task_activity`
--

CREATE TABLE `task_activity` (
  `id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `activity_message` text NOT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `type` varchar(50) NOT NULL DEFAULT 'general'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `task_activity`
--

INSERT INTO `task_activity` (`id`, `task_id`, `user_id`, `activity_message`, `created_at`, `type`) VALUES
(4, 24, 2, 'Manjish Upadhaya updated the task status from \"Completed\" to \"To Do\"', '2025-05-27 16:18:57', 'general'),
(5, 24, 2, 'Manjish Upadhaya updated the task status from \"To Do\" to \"In Progress\"', '2025-05-27 16:34:23', 'general'),
(6, 24, 2, 'Manjish Upadhaya updated the task status from \"In Progress\" to \"Completed\"', '2025-05-27 16:40:14', 'status'),
(7, 24, 2, 'Manjish Upadhaya updated the task status from \"Completed\" to \"To Do\"', '2025-05-27 22:01:39', 'status'),
(8, 24, 2, 'Manjish Upadhaya updated the task status from \"To Do\" to \"Completed\"', '2025-05-27 22:03:02', 'status'),
(22, 24, 2, 'Manjish Upadhaya updated the task title to \"LCC Banner Design\"', '2025-05-27 22:45:56', 'title'),
(23, 24, 2, 'Manjish Upadhaya updated the task start date to \"2025-05-28\"', '2025-05-27 23:53:26', 'start_date'),
(24, 24, 2, 'Manjish Upadhaya updated the task start date to \"2025-05-28\"', '2025-05-27 23:54:45', 'start_date'),
(25, 24, 2, 'Manjish Upadhaya updated the task start date to \"2025-05-30\"', '2025-05-27 23:58:24', 'start_date'),
(26, 24, 2, 'Manjish Upadhaya updated the task start date to \"2025-05-30\"', '2025-05-28 00:00:22', 'start_date'),
(27, 24, 2, 'Manjish Upadhaya updated the task start date to \"2025-05-27\"', '2025-05-28 00:03:00', 'start_date'),
(28, 24, 2, 'Manjish Upadhaya updated the task start date to \"2025-05-29\"', '2025-05-28 00:04:33', 'start_date'),
(29, 24, 2, 'Manjish Upadhaya updated the task end date to \"2025-05-30\"', '2025-05-28 00:07:46', 'end_date'),
(30, 24, 2, 'Manjish Upadhaya updated the task end date to \"2025-05-31\"', '2025-05-28 00:08:02', 'end_date'),
(31, 24, 2, 'Manjish Upadhaya updated the task start date to \"2025-05-31\"', '2025-05-28 00:08:09', 'start_date'),
(32, 24, 2, 'Manjish Upadhaya updated the task start date to \"2025-05-29\"', '2025-05-28 00:12:42', 'start_date'),
(33, 24, 2, 'Manjish Upadhaya updated the task end date to \"2025-05-27\"', '2025-05-28 00:12:46', 'end_date'),
(34, 24, 2, 'Manjish Upadhaya added assignee \'Bikash Thapa\'', '2025-05-28 01:22:10', 'assignee_update'),
(35, 24, 2, 'Manjish Upadhaya removed assignee \'Bikash Thapa\'', '2025-05-28 01:22:20', 'assignee_update'),
(36, 24, 2, 'Manjish Upadhaya added assignee \'Sita Rai\'', '2025-05-28 01:23:12', 'assignee_update'),
(37, 24, 2, 'Manjish Upadhaya updated the task end date to \"2025-05-30\"', '2025-05-28 01:23:31', 'end_date'),
(38, 25, 2, 'Manjish Upadhaya removed assignee \'Sita Rai\'', '2025-05-28 01:26:02', 'assignee_update'),
(39, 25, 2, 'Manjish Upadhaya added assignee \'Bikash Thapa\'', '2025-05-28 01:26:08', 'assignee_update'),
(40, 25, 2, 'Manjish Upadhaya added assignee \'Alice Sharma\'', '2025-05-28 01:26:09', 'assignee_update'),
(41, 25, 2, 'Manjish Upadhaya added assignee \'Sita Rai\'', '2025-05-28 01:26:10', 'assignee_update'),
(42, 25, 2, 'Manjish Upadhaya updated the task start date to \"2025-05-21\"', '2025-05-28 01:26:22', 'start_date'),
(43, 25, 2, 'Manjish Upadhaya updated the task end date to \"2025-05-25\"', '2025-05-28 01:26:25', 'end_date'),
(45, 24, 2, 'Manjish Upadhaya removed assignee \'Alice Sharma\'', '2025-05-28 09:16:22', 'assignee_update'),
(46, 24, 2, 'Manjish Upadhaya added assignee \'Tara Upadhaya\'', '2025-05-28 09:18:48', 'assignee_update'),
(47, 24, 2, 'Manjish Upadhaya updated the task priority from \"Low\" to \"Normal\"', '2025-05-28 09:49:16', 'priority'),
(48, 24, 2, 'Manjish Upadhaya updated the task priority from \"Normal\" to \"High\"', '2025-05-28 09:50:18', 'priority'),
(49, 24, 2, 'Manjish Upadhaya added assignee \'Alice Sharma\'', '2025-05-28 09:52:56', 'assignee_update'),
(50, 24, 2, 'Manjish Upadhaya removed assignee \'Alice Sharma\'', '2025-05-28 09:52:57', 'assignee_update'),
(51, 24, 2, 'Manjish Upadhaya updated the task end date to \"2025-05-31\"', '2025-05-28 09:53:23', 'end_date'),
(52, 24, 2, 'Manjish Upadhaya updated the task priority from \"High\" to \"Low\"', '2025-05-28 14:23:38', 'priority'),
(53, 25, 2, 'Manjish Upadhaya updated the task priority from \"Low\" to \"Normal\"', '2025-05-28 15:05:18', 'priority'),
(54, 25, 2, 'Manjish Upadhaya updated the task status from \"To Do\" to \"Complete\"', '2025-05-30 15:20:31', 'status'),
(58, 24, 20, 'Manjish Upadhaya added assignee \'Alice Sharma\'', '2025-06-22 08:30:12', 'assignee_update'),
(59, 24, 2, 'Pneumotech removed assignee \'Manjish Upadhaya\'', '2025-06-22 11:16:27', 'assignee_update'),
(60, 28, 2, 'Pneumotech added assignee \'Manjish Upadhaya\'', '2025-06-22 11:51:49', 'assignee_update'),
(61, 28, 20, 'Manjish Upadhaya updated the task priority from \"High\" to \"Normal\"', '2025-06-25 07:31:16', 'priority'),
(62, 28, 20, 'Manjish Upadhaya updated the task priority from \"Normal\" to \"High\"', '2025-06-25 07:31:24', 'priority'),
(95, 28, 2, 'Pneumotech updated the  Approval Status from \"Pending\" to \"Approved\"', '2025-06-26 04:06:24', 'approval'),
(96, 28, 2, 'Pneumotech updated the task status from \"To Do\" to \"Complete\"', '2025-06-26 08:38:54', 'status'),
(97, 28, 2, 'Pneumotech updated the  Approval Status from \"Approved\" to \"Pending\"', '2025-06-26 08:39:55', 'approval'),
(102, 24, 2, 'Pneumotech added assignee \'Suraj Regmi\'', '2025-06-26 13:30:48', 'assignee_update'),
(144, 31, 20, 'Manjish Upadhaya updated the task status from \"To Do\" to \"In Progress\"', '2025-06-29 08:46:00', 'status'),
(145, 28, 2, 'Pneumotech updated the  Approval Status from \"Pending\" to \"Approved\"', '2025-06-29 22:53:37', 'approval'),
(146, 28, 20, 'Manjish Upadhaya updated the task status from \"Complete\" to \"In Progress\"', '2025-06-29 22:57:30', 'status'),
(147, 28, 20, 'Manjish Upadhaya updated the task status from \"In Progress\" to \"Complete\"', '2025-06-29 22:58:05', 'status'),
(148, 31, 20, 'Manjish Upadhaya updated the task status from \"In Progress\" to \"Complete\"', '2025-06-30 07:34:56', 'status'),
(149, 31, 2, 'Pneumotech updated the  Approval Status from \"Pending\" to \"Rejected\"', '2025-06-30 07:37:11', 'approval'),
(150, 31, 2, 'Pneumotech updated the  Approval Status from \"Rejected\" to \"Approved\"', '2025-06-30 07:37:58', 'approval'),
(151, 31, 20, 'Manjish Upadhaya updated the task status from \"In Progress\" to \"Complete\"', '2025-06-30 07:38:04', 'status'),
(152, 31, 2, 'Pneumotech updated the  Approval Status from \"Pending\" to \"Approved\"', '2025-06-30 07:38:13', 'approval'),
(159, 33, 31, 'Nishan Pandey updated the task status from \"To Do\" to \"In Progress\"', '2025-06-30 14:58:42', 'status'),
(160, 33, 31, 'Nishan Pandey updated the task status from \"In Progress\" to \"Complete\"', '2025-06-30 14:59:21', 'status'),
(161, 33, 2, 'Pneumotech updated the  Approval Status from \"Pending\" to \"Approved\"', '2025-06-30 14:59:52', 'approval'),
(162, 28, 2, 'Pneumotech updated the task title to \"Crazy Stuff Cook\"', '2025-07-01 10:15:00', 'title'),
(163, 28, 2, 'Pneumotech added assignee \'Sita Rai\'', '2025-07-01 10:19:29', 'assignee_update'),
(164, 33, 20, 'Manjish Upadhaya updated the task status from \"Complete\" to \"To Do\"', '2025-07-01 10:24:38', 'status'),
(165, 33, 20, 'Manjish Upadhaya updated the task status from \"To Do\" to \"In Progress\"', '2025-07-01 10:24:39', 'status'),
(166, 33, 20, 'Manjish Upadhaya updated the task status from \"In Progress\" to \"Complete\"', '2025-07-01 10:24:45', 'status'),
(167, 24, 2, 'Pneumotech added assignee \'Manjish Upadhaya\'', '2025-07-02 07:19:53', 'assignee_update'),
(168, 24, 20, 'Manjish Upadhaya updated the task status from \"Complete\" to \"In Progress\"', '2025-07-02 07:44:17', 'status'),
(169, 24, 2, 'Pneumotech updated the task end date to \"2025-06-02\"', '2025-07-02 07:45:11', 'end_date'),
(170, 24, 2, 'Pneumotech updated the task end date to \"2025-07-02\"', '2025-07-02 07:45:49', 'end_date'),
(171, 25, 2, 'Pneumotech added assignee \'Manjish Upadhaya\'', '2025-07-02 13:10:58', 'assignee_update'),
(172, 25, 2, 'Pneumotech removed assignee \'Manjish Upadhaya\'', '2025-07-02 13:32:28', 'assignee_update'),
(173, 25, 2, 'Pneumotech added assignee \'Manjish Upadhaya\'', '2025-07-02 13:33:01', 'assignee_update'),
(174, 24, 2, 'Pneumotech removed assignee \'Manjish Upadhaya\'', '2025-07-02 13:52:59', 'assignee_update'),
(175, 24, 2, 'Pneumotech added assignee \'Manjish Upadhaya\'', '2025-07-02 13:53:08', 'assignee_update'),
(177, 34, 2, 'Pneumotech updated the task priority from \"Normal\" to \"High\"', '2025-07-03 09:03:11', 'priority'),
(178, 34, 2, 'Pneumotech updated the task title to \"Whole website Refactoring and Redesignning\"', '2025-07-03 09:03:23', 'title'),
(179, 34, 20, 'Manjish Upadhaya updated the task status from \"To Do\" to \"Complete\"', '2025-07-03 09:06:03', 'status'),
(180, 34, 2, 'Pneumotech updated the  Approval Status from \"Pending\" to \"Rejected\"', '2025-07-03 09:06:15', 'approval'),
(181, 34, 2, 'Pneumotech updated the  Approval Status from \"Rejected\" to \"Approved\"', '2025-07-03 16:04:25', 'approval'),
(182, 34, 2, 'Pneumotech updated the task status from \"In Progress\" to \"Complete\"', '2025-07-03 16:04:26', 'status'),
(183, 34, 2, 'Pneumotech updated the  Approval Status from \"Pending\" to \"Approved\"', '2025-07-03 16:04:39', 'approval'),
(184, 34, 2, 'Pneumotech removed assignee \'Manjish Upadhaya\'', '2025-07-05 22:55:22', 'assignee_update'),
(185, 34, 2, 'Pneumotech added assignee \'Manjish Upadhaya\'', '2025-07-05 22:55:26', 'assignee_update'),
(186, 34, 2, 'Pneumotech updated the  Approval Status from \"Pending\" to \"Approved\"', '2025-09-03 11:45:21', 'approval'),
(187, 34, 2, 'Pneumotech updated the  Approval Status from \"Approved\" to \"Pending\"', '2025-09-03 11:45:21', 'approval'),
(188, 34, 2, 'Pneumotech updated the task status from \"Complete\" to \"In Progress\"', '2025-09-03 11:45:42', 'status');

-- --------------------------------------------------------

--
-- Table structure for table `task_assignees`
--

CREATE TABLE `task_assignees` (
  `id` int(11) NOT NULL,
  `task_id` int(11) DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `assigned_on` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `task_assignees`
--

INSERT INTO `task_assignees` (`id`, `task_id`, `user_id`, `assigned_on`) VALUES
(84, 28, 20, '2025-06-22 06:06:49'),
(92, 31, 20, '2025-06-29 02:57:36'),
(96, 33, 31, '2025-06-30 09:10:17'),
(97, 33, 20, '2025-06-30 09:10:17'),
(98, 28, 5, '2025-07-01 04:34:29'),
(101, 25, 20, '2025-07-02 07:48:01'),
(102, 24, 20, '2025-07-02 08:08:08'),
(104, 34, 5, '2025-07-03 03:16:34'),
(105, 34, 21, '2025-07-03 03:16:34'),
(107, 34, 20, '2025-07-05 17:10:26');

-- --------------------------------------------------------

--
-- Table structure for table `task_comments`
--

CREATE TABLE `task_comments` (
  `id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `message` text NOT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `task_comments`
--

INSERT INTO `task_comments` (`id`, `task_id`, `user_id`, `message`, `created_at`, `updated_at`) VALUES
(49, 24, 21, 'baball vako cha tw solti', '2025-05-25 12:10:00', '2025-05-25 12:10:00'),
(64, 24, 2, 'waht the fuck', '2025-05-27 16:19:45', '2025-05-27 16:19:45'),
(65, 24, 2, 'craxy ', '2025-05-27 16:29:47', '2025-05-27 16:29:47'),
(66, 24, 2, 'craxy', '2025-05-27 16:34:01', '2025-05-27 16:34:01'),
(68, 24, 2, 'waht has just happend', '2025-05-27 22:01:15', '2025-05-27 22:01:15'),
(69, 24, 2, 'lol', '2025-05-27 22:01:22', '2025-05-27 22:01:22'),
(70, 24, 2, 'i dont know how can i make this things right or on my favour', '2025-05-27 23:19:54', '2025-05-27 23:19:54'),
(71, 24, 2, 'This seems unacceptable for me currently but i think it would fixed soon ', '2025-05-28 10:04:22', '2025-05-28 10:04:22'),
(72, 25, 20, 'i would like to commnet', '2025-05-28 18:58:13', '2025-05-28 18:58:13'),
(85, 31, 20, 'I am into this task and will finish soon', '2025-06-29 08:46:22', '2025-06-29 08:46:22'),
(86, 31, 2, 'this will be done soon', '2025-06-29 08:51:07', '2025-06-29 08:51:07'),
(87, 28, 20, 'Hellowrold ', '2025-06-29 22:58:38', '2025-06-29 22:58:38'),
(88, 28, 20, 'this was crazy ', '2025-06-29 22:58:44', '2025-06-29 22:58:44'),
(89, 28, 20, 'common man ', '2025-06-29 22:58:50', '2025-06-29 22:58:50'),
(91, 31, 2, 'you need to redesign ', '2025-06-30 07:37:05', '2025-06-30 07:37:05'),
(95, 33, 2, 'Guys please finish this all task in the desired time as this is really urgent ', '2025-06-30 14:56:04', '2025-06-30 14:56:04'),
(97, 28, 2, 'i think something just happend ', '2025-07-01 10:22:01', '2025-07-01 10:22:01'),
(98, 34, 2, 'Do this task as soon as possible', '2025-07-03 09:03:38', '2025-07-03 09:03:38'),
(99, 34, 20, 'okay I will working on this after', '2025-07-03 09:06:58', '2025-07-03 09:06:58');

-- --------------------------------------------------------

--
-- Table structure for table `task_files`
--

CREATE TABLE `task_files` (
  `id` int(11) NOT NULL,
  `task_id` int(11) DEFAULT NULL,
  `file_type` varchar(50) DEFAULT NULL,
  `file_name` varchar(255) DEFAULT NULL,
  `file_path` varchar(500) DEFAULT NULL,
  `uploaded_at` datetime DEFAULT current_timestamp(),
  `uploader_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `task_files`
--

INSERT INTO `task_files` (`id`, `task_id`, `file_type`, `file_name`, `file_path`, `uploaded_at`, `uploader_id`) VALUES
(20, 24, 'generic', '494304302_3941913426063711_2113058693650969249_n.jpg', '/uploads/494304302_3941913426063711_2113058693650969249_n.jpg', '2025-05-28 16:46:09', 2),
(30, 31, 'generic', '4119a8fa-b87b-4a14-8e73-be43d7b0de1f-494304302_3941913426063711_2113058693650969249_n (1) (1).jpg', '/uploads/4119a8fa-b87b-4a14-8e73-be43d7b0de1f-494304302_3941913426063711_2113058693650969249_n (1) (1).jpg', '2025-06-29 08:42:36', 2),
(35, 33, 'generic', 'd943abc7-c5a5-43c3-97b6-58b3485636be-Invoice 121.pdf', '/uploads/d943abc7-c5a5-43c3-97b6-58b3485636be-Invoice 121.pdf', '2025-06-30 14:55:17', 2),
(36, 33, 'generic', '26ec4fe1-98be-4a97-9117-ac1de5e44ac9-491717699_122213091824158232_316226170847741125_n.jpg', '/uploads/26ec4fe1-98be-4a97-9117-ac1de5e44ac9-491717699_122213091824158232_316226170847741125_n.jpg', '2025-06-30 14:55:17', 2),
(37, 33, 'generic', 'Task Management.png', '/uploads/Task Management.png', '2025-06-30 14:59:15', 31),
(40, 34, 'generic', 'Screenshot 2025-07-03 at 12.22.24 AM.png', '/uploads/Screenshot 2025-07-03 at 12.22.24 AM.png', '2025-07-03 09:02:47', 2);

-- --------------------------------------------------------

--
-- Table structure for table `task_links`
--

CREATE TABLE `task_links` (
  `id` int(11) NOT NULL,
  `task_id` int(11) DEFAULT NULL,
  `link` text NOT NULL,
  `type` enum('normal','drive') NOT NULL,
  `added_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `task_links`
--

INSERT INTO `task_links` (`id`, `task_id`, `link`, `type`, `added_at`) VALUES
(14, 24, 'https://manjish.drive.com', 'drive', '2025-05-27 22:46:20');

-- --------------------------------------------------------

--
-- Table structure for table `task_tags`
--

CREATE TABLE `task_tags` (
  `tag_id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `tag_name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `task_tags`
--

INSERT INTO `task_tags` (`tag_id`, `task_id`, `tag_name`) VALUES
(38, 24, 'Web-Design'),
(39, 24, 'Research'),
(40, 24, 'Feature'),
(41, 25, ''),
(47, 28, 'Feature'),
(48, 28, 'Bug'),
(49, 28, 'Urgent'),
(55, 31, 'Urgent'),
(56, 31, 'Research'),
(59, 33, 'Feature'),
(60, 33, 'Urgent'),
(61, 34, 'Web-Design');

-- --------------------------------------------------------

--
-- Table structure for table `Users`
--

CREATE TABLE `Users` (
  `id` int(36) NOT NULL,
  `email` varchar(255) NOT NULL,
  `avatar` varchar(255) DEFAULT 'avatar/default-avatar.png',
  `password` varchar(255) NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `identity_card_no` varchar(50) DEFAULT NULL,
  `phone_number` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `job_title` varchar(100) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `role` enum('admin','employee') DEFAULT 'employee',
  `isOnline` tinyint(1) DEFAULT 0,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `Users`
--

INSERT INTO `Users` (`id`, `email`, `avatar`, `password`, `name`, `identity_card_no`, `phone_number`, `address`, `country`, `created_at`, `job_title`, `department`, `role`, `isOnline`, `updated_at`) VALUES
(2, 'manjish@admin.com', '/avatar/default-avatar.png', '$2b$10$x/gdSia3CrIg7/7xu7M8jeoXjzRPLhND0qiXxgffskS.feQjqyCE6', 'Pneumotech', '123', '9807553740', 'Tilottama, Nepal', 'Nepal', '2025-05-06 19:18:29', 'CEO/Founder', 'CEO', 'admin', 0, '2025-06-26 03:42:05'),
(4, 'bikash@company.com', 'avatar/default-avatar.png', '$2b$10$7GqI1IDRZFEIUw29f4y9sOp5fA.Ld8F4zJutPfy9CEqIQeyB8k2Zu', 'Bikash Thapa', 'WOW678', NULL, 'Lalitpur, Nepal', NULL, '2025-05-13 08:34:48', 'Frontend Developer', 'Development', 'employee', 0, '2025-05-17 16:32:27'),
(5, 'sita@company.com', 'avatar/default-avatar.png', '$2b$10$7GqI1IDRZFEIUw29f4y9sOp5fA.Ld8F4zJutPfy9CEqIQeyB8k2Zu', 'Sita Rai', '114YUYT', NULL, 'Bhaktapur, Nepal', NULL, '2025-05-13 08:34:48', 'UI/UX Designer', 'Design', 'employee', 1, '2025-05-17 16:32:14'),
(7, 'meena@company.com', 'avatar/default-avatar.png', '$2b$10$7GqI1IDRZFEIUw29f4y9sOp5fA.Ld8F4zJutPfy9CEqIQeyB8k2Zu', 'Meena Gurung', '123HTY', NULL, 'Butwal, Nepal', NULL, '2025-05-13 08:34:48', 'Recruiter', 'HR', 'employee', 1, '2025-05-17 16:31:48'),
(20, 'manjishupadhaya@gmail.com', '/uploads/695775e0-720c-4710-a70e-fa4d8309dc6e-my cropped (1).png', '$2b$10$f84Phbjnu40VfIh7CgXczu8AO/NuRRexwnIiydfl1qlvl5VApbAlu', 'Manjish Upadhaya', '224455', '9807553721', 'Tilottama-10, Butwal', NULL, '2025-05-20 07:06:59', 'UI UX Designer', 'Development', 'employee', 0, '2025-07-02 05:31:36'),
(21, 'arjun@gmail.com', NULL, '$2b$10$QfgxTG9VBcPbtavp3KtkeuCWt7Hu1u3Cr9B28CpAJsbfU21ARfGwS', 'Arjun Karki', '12345', '9812345665', 'Tilottama-10, Butwal', NULL, '2025-05-20 11:11:36', 'Gym Trainer', 'Sales', 'employee', 0, '2025-07-01 06:08:06'),
(27, 'robot@gmail.com', '/uploads/6c9909f7-4910-4e8a-8ceb-00e806272d7e-bbb3c30e-13d2-447a-b5ae-a4d58cd8233b.jpg', '$2b$10$c2u5XW57EQbxAMJ75LZ2T.FWNkkr3.XsVmhudK47hdyXOr/QmK5vK', 'Robot Ghimire', '22467', '9807553740', 'Tilottama 10, Buddhapath', NULL, '2025-06-26 03:39:37', 'Normal Designer', 'Design', 'admin', 0, '2025-07-01 04:28:15'),
(28, 'pandeynilam054@gmail.com', '/uploads/b485e5dc-f6a7-46b9-818d-6a7ff2b26940-WhatsApp Image 2023-12-29 at 9.09-PhotoRoom (4) (2).png', '$2b$10$RwAPkFHFetouIreK4CPPxewkKxpb/SOuWGEjuk5Nh.QJ/Iko2jXhy', 'Nilam Pandey', '77889', '9869455826', 'Janakinagar, Rupandehi', NULL, '2025-06-01 00:00:00', 'Social Media Marketer', 'Development', 'employee', 0, '2025-06-26 10:38:42'),
(31, 'nishan@gmail.com', NULL, '$2b$10$6ku69bN0rSrGBLu.jCLcBODmLY92PnEivaVvWMeYdYHtnL7pBE7zq', 'Nishan Pandey', '957686', '9869455826', 'Palpa, Argali', NULL, '2025-06-30 09:06:44', 'Marketing Expert', 'Design', 'employee', 0, '2025-06-30 09:06:44'),
(32, 'rajendra@gmail..com', '/uploads/aaf74735-1abf-42a8-bce9-3bab8e58c203-26ec4fe1-98be-4a97-9117-ac1de5e44ac9-491717699_122213091824158232_316226170847741125_n.jpg', '$2b$10$bC6E5fjjlDpMo3ktR./XQu9pNzBYsXcYcw5gbvfPl8yXAT8CDXAXO', 'Rajendra Pariyar', '775857', '9807553740', 'Tilottama 10, Buddhapath', NULL, '2025-07-01 06:07:18', 'Farmer', 'Sales', 'employee', 0, '2025-07-01 06:08:22'),
(34, 'suresh@gmail.com', '/uploads/e99fb40a-42de-4c38-ba36-e0be7d0f6d2b-494304302_3941913426063711_2113058693650969249_n (1) (1).jpg', '$2b$10$v4izXGQ/zgFcGSxxVS77Zu9rl.xkRNNrKStcxk0oBIMvWdRcONQIy', 'Suresh Kumar', '47657', '', 'tilottama 10', NULL, '2025-07-03 03:24:31', 'UI UX Designer', 'Design', 'employee', 0, '2025-07-03 03:24:58');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `notification_recipients`
--
ALTER TABLE `notification_recipients`
  ADD PRIMARY KEY (`id`),
  ADD KEY `notification_id` (`notification_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `projects`
--
ALTER TABLE `projects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `space_id` (`space_id`);

--
-- Indexes for table `spaces`
--
ALTER TABLE `spaces`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `tasks`
--
ALTER TABLE `tasks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_project_id` (`project_id`);

--
-- Indexes for table `task_activity`
--
ALTER TABLE `task_activity`
  ADD PRIMARY KEY (`id`),
  ADD KEY `task_id` (`task_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `task_assignees`
--
ALTER TABLE `task_assignees`
  ADD PRIMARY KEY (`id`),
  ADD KEY `task_assignees_ibfk_1` (`task_id`),
  ADD KEY `task_assignees_ibfk_2` (`user_id`);

--
-- Indexes for table `task_comments`
--
ALTER TABLE `task_comments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `task_id` (`task_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `task_files`
--
ALTER TABLE `task_files`
  ADD PRIMARY KEY (`id`),
  ADD KEY `task_files_ibfk_1` (`task_id`),
  ADD KEY `fk_uploader` (`uploader_id`);

--
-- Indexes for table `task_links`
--
ALTER TABLE `task_links`
  ADD PRIMARY KEY (`id`),
  ADD KEY `task_links_ibfk_1` (`task_id`);

--
-- Indexes for table `task_tags`
--
ALTER TABLE `task_tags`
  ADD PRIMARY KEY (`tag_id`),
  ADD KEY `task_id` (`task_id`);

--
-- Indexes for table `Users`
--
ALTER TABLE `Users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `notification_recipients`
--
ALTER TABLE `notification_recipients`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `projects`
--
ALTER TABLE `projects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT for table `spaces`
--
ALTER TABLE `spaces`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=79;

--
-- AUTO_INCREMENT for table `tasks`
--
ALTER TABLE `tasks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT for table `task_activity`
--
ALTER TABLE `task_activity`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=189;

--
-- AUTO_INCREMENT for table `task_assignees`
--
ALTER TABLE `task_assignees`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=108;

--
-- AUTO_INCREMENT for table `task_comments`
--
ALTER TABLE `task_comments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=100;

--
-- AUTO_INCREMENT for table `task_files`
--
ALTER TABLE `task_files`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- AUTO_INCREMENT for table `task_links`
--
ALTER TABLE `task_links`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `task_tags`
--
ALTER TABLE `task_tags`
  MODIFY `tag_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=62;

--
-- AUTO_INCREMENT for table `Users`
--
ALTER TABLE `Users`
  MODIFY `id` int(36) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `notification_recipients`
--
ALTER TABLE `notification_recipients`
  ADD CONSTRAINT `notification_recipients_ibfk_1` FOREIGN KEY (`notification_id`) REFERENCES `notifications` (`id`),
  ADD CONSTRAINT `notification_recipients_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `projects`
--
ALTER TABLE `projects`
  ADD CONSTRAINT `projects_ibfk_1` FOREIGN KEY (`space_id`) REFERENCES `spaces` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `tasks`
--
ALTER TABLE `tasks`
  ADD CONSTRAINT `fk_project_id` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `task_activity`
--
ALTER TABLE `task_activity`
  ADD CONSTRAINT `task_activity_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `task_activity_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `task_assignees`
--
ALTER TABLE `task_assignees`
  ADD CONSTRAINT `task_assignees_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `task_assignees_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `Users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `task_comments`
--
ALTER TABLE `task_comments`
  ADD CONSTRAINT `task_comments_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `task_comments_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `task_files`
--
ALTER TABLE `task_files`
  ADD CONSTRAINT `fk_uploader` FOREIGN KEY (`uploader_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `task_files_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `task_links`
--
ALTER TABLE `task_links`
  ADD CONSTRAINT `task_links_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `task_tags`
--
ALTER TABLE `task_tags`
  ADD CONSTRAINT `task_tags_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
